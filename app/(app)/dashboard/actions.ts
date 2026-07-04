"use server";

import { revalidatePath } from "next/cache";
import { generateText } from "ai";
import { geminiModel } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

const OUTSTANDING_STATUSES = ["Missing", "Needs Fix", "Rejected"] as const;

export interface GenerateReminderResult {
  ok: boolean;
  message?: string;
  error?: string;
}

export interface SaveReminderResult {
  ok: boolean;
  error?: string;
}

function formatDate(value: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Draft a warm, deadline-aware reminder for a matter's outstanding documents
 * using Gemini. Non-streaming — the paralegal reviews the whole draft at once.
 */
export async function generateReminder(matterId: string): Promise<GenerateReminderResult> {
  if (!matterId) return { ok: false, error: "Missing matter." };

  const supabase = await createClient();

  const { data: matter } = await supabase
    .from("matters")
    .select("id, matter_number, clients:client_id(full_name)")
    .eq("id", matterId)
    .maybeSingle();

  if (!matter) return { ok: false, error: "Matter not found." };

  const { data: docs } = await supabase
    .from("document_requests")
    .select("title, status, due_date")
    .eq("matter_id", matterId)
    .in("status", OUTSTANDING_STATUSES as unknown as string[])
    .order("due_date", { ascending: true });

  const outstanding = docs ?? [];
  if (outstanding.length === 0) {
    return { ok: false, error: "This matter has no outstanding documents." };
  }

  const client =
    (matter.clients as unknown as { full_name: string } | null)?.full_name ?? "the client";

  // Earliest due date among outstanding docs is the effective deadline.
  const dueDates = outstanding
    .map((d) => d.due_date)
    .filter((d): d is string => Boolean(d))
    .sort();
  const deadline = formatDate(dueDates[0] ?? null);

  const docList = outstanding
    .map((d) => `- ${d.title} (currently: ${d.status})`)
    .join("\n");

  const system = `You are a friendly, professional paralegal assistant drafting a reminder message to a client about the divorce-case documents they still owe. Write the message that will be sent to the client.

Rules:
- Warm, encouraging, and respectful in tone — never cold, pushy, or threatening.
- Name each outstanding document specifically so the client knows exactly what to provide.
- Mention the deadline clearly if one is provided.
- End on an encouraging, supportive note.
- Do NOT give legal advice and do NOT imply any legal consequences or threats.
- Keep it under 120 words. Return ONLY the message text — no subject line, no placeholders, no sign-off name in brackets.`;

  const prompt = `Client name: ${client}
Matter: ${matter.matter_number}
Deadline: ${deadline ?? "no fixed deadline (ask them to send as soon as they can)"}

Outstanding documents:
${docList}

Write the reminder message now.`;

  try {
    const { text } = await generateText({
      model: geminiModel,
      system,
      prompt,
    });
    const message = text.trim();
    if (!message) {
      return { ok: false, error: "The assistant returned an empty message. Please try again." };
    }
    return { ok: true, message };
  } catch {
    return {
      ok: false,
      error: "Couldn't reach the AI service. Please try again.",
    };
  }
}

/**
 * Persist a drafted reminder (sending is mocked — no email is integrated) and
 * log it to the activity feed.
 */
export async function saveReminder(
  matterId: string,
  message: string,
): Promise<SaveReminderResult> {
  const trimmed = message.trim();
  if (!matterId || !trimmed) {
    return { ok: false, error: "Nothing to save." };
  }

  const supabase = await createClient();

  const { data: matter } = await supabase
    .from("matters")
    .select("id, clients:client_id(full_name)")
    .eq("id", matterId)
    .maybeSingle();

  if (!matter) return { ok: false, error: "Matter not found." };
  const client =
    (matter.clients as unknown as { full_name: string } | null)?.full_name ?? "the client";

  const { error: insertError } = await supabase.from("reminders").insert({
    matter_id: matterId,
    message: trimmed,
    sent: false,
  });
  if (insertError) {
    return { ok: false, error: `Could not save the reminder: ${insertError.message}` };
  }

  await supabase.from("activities").insert({
    matter_id: matterId,
    actor: "paralegal",
    action: "reminder",
    detail: `Drafted a reminder for ${client}`,
  });

  revalidatePath("/dashboard");
  return { ok: true };
}
