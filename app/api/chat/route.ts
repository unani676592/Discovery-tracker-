import { streamText, convertToModelMessages, type UIMessage } from "ai";
import { geminiModel } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

// Allow streamed responses up to 30 seconds.
export const maxDuration = 30;

/** Flatten a UIMessage's text parts into a single string. */
function messageText(message: UIMessage): string {
  return message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
    .trim();
}

function buildSystemPrompt(doc: {
  title: string;
  category: string;
  description: string | null;
  due_date: string | null;
  status: string;
}): string {
  const due = doc.due_date
    ? new Date(doc.due_date).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "no specific due date";

  return `You are the Discovery Assistant inside a family-law client portal. You are helping a client understand and provide ONE specific document their legal team has requested during discovery.

The document request you are helping with:
- Title: ${doc.title}
- Category: ${doc.category}
- Description: ${doc.description ?? "(no extra description provided)"}
- Due date: ${due}
- Current status: ${doc.status}

How to respond:
- Use plain, everyday language. Never use legal jargon.
- Be warm, calm, and reassuring — the client may feel overwhelmed or anxious.
- Help with practical questions such as "why is this needed?", "do joint accounts count?", or "is a screenshot okay?".
- Keep answers short: 2 to 4 sentences, unless the client explicitly asks for more detail.
- Stay focused on this document and how to gather or upload it. If asked about something unrelated, gently steer back.

Important boundary:
- You do NOT give legal advice. If the client asks anything that requires legal judgment — their rights, case strategy, what a judge might decide, whether they should sign something — kindly tell them that's a question for their attorney and encourage them to reach out to their legal team.`;
}

export async function POST(req: Request) {
  const { messages, documentId } = (await req.json()) as {
    messages: UIMessage[];
    documentId?: string;
  };

  if (!documentId) {
    return new Response("Missing documentId", { status: 400 });
  }

  const supabase = await createClient();

  // Load the document from the DB so the system prompt and persistence keys are
  // trustworthy (not taken from the client).
  const { data: doc } = await supabase
    .from("document_requests")
    .select("id, matter_id, title, category, description, due_date, status")
    .eq("id", documentId)
    .maybeSingle();

  if (!doc) {
    return new Response("Document not found", { status: 404 });
  }

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const userText = lastUser ? messageText(lastUser) : "";

  // Determine whether this is the client's first Ask AI on this document — before
  // we insert the new user message — so we log the activity exactly once.
  const { count } = await supabase
    .from("chat_history")
    .select("id", { count: "exact", head: true })
    .eq("document_request_id", documentId);
  const isFirstUse = (count ?? 0) === 0;

  // Persist the incoming user message.
  if (userText) {
    await supabase.from("chat_history").insert({
      matter_id: doc.matter_id,
      document_request_id: doc.id,
      role: "user",
      content: userText,
    });
  }

  // Activity feed entry the first time the client uses Ask AI on this document.
  if (isFirstUse) {
    await supabase.from("activities").insert({
      matter_id: doc.matter_id,
      actor: "client",
      action: "ai_chat",
      detail: `Asked the AI assistant about "${doc.title}"`,
    });
  }

  const result = streamText({
    model: geminiModel,
    system: buildSystemPrompt(doc),
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse({
    onFinish: async ({ responseMessage }) => {
      const text = messageText(responseMessage);
      if (text) {
        await supabase.from("chat_history").insert({
          matter_id: doc.matter_id,
          document_request_id: doc.id,
          role: "assistant",
          content: text,
        });
      }
    },
  });
}
