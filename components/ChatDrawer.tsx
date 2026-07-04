"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Sparkles, SendHorizontal, X, Loader2, AlertCircle, RotateCcw } from "lucide-react";
import { loadChatHistory } from "@/app/(app)/client/actions";
import { StatusBadge } from "@/components/StatusBadge";
import type { DocumentRequest } from "@/lib/types";

const STARTERS = [
  "Why do you need this?",
  "What exactly should I upload?",
  "Do joint accounts count?",
];

/** Flatten a UIMessage's text parts into a single string. */
function messageText(message: UIMessage): string {
  return message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");
}

/**
 * The AI chat panel. Heavy (pulls in @ai-sdk/react + ai + framer-motion), so it
 * lives in its own module and is dynamically imported by AskAI only when opened.
 */
export function ChatDrawer({ doc, onClose }: { doc: DocumentRequest; onClose: () => void }) {
  const [input, setInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, setMessages, error, regenerate } = useChat({
    id: doc.id,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: { documentId: doc.id },
    }),
  });

  const busy = status === "submitted" || status === "streaming";

  // Resume the persisted conversation for this document on open.
  useEffect(() => {
    let active = true;
    loadChatHistory(doc.id).then((rows) => {
      if (!active) return;
      setMessages(
        rows.map((r) => ({
          id: r.id,
          role: r.role,
          parts: [{ type: "text", text: r.content }],
        })) as UIMessage[],
      );
      setLoadingHistory(false);
    });
    return () => {
      active = false;
    };
    // setMessages is stable; only re-run if the document changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.id]);

  // Keep the latest message in view as tokens stream in.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    sendMessage({ text: trimmed });
    setInput("");
  }

  const isEmpty = !loadingHistory && messages.length === 0;
  const showTyping =
    status === "submitted" ||
    (status === "streaming" &&
      messages.length > 0 &&
      messages[messages.length - 1].role === "user");

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
      />

      {/* Drawer */}
      <motion.aside
        role="dialog"
        aria-modal="true"
        className="relative flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-md sm:rounded-l-2xl"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
      >
        {/* Header */}
        <header className="flex items-start justify-between gap-3 border-b border-gray-200 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50">
                <Sparkles className="h-4 w-4 text-[#2563EB]" />
              </span>
              <h2 className="truncate text-sm font-semibold text-gray-900">Ask AI</h2>
            </div>
            <p className="mt-1.5 truncate text-sm text-gray-600">{doc.title}</p>
            <div className="mt-1.5">
              <StatusBadge status={doc.status} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {loadingHistory ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-gray-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading conversation…
            </div>
          ) : (
            <>
              {isEmpty && (
                <div className="rounded-xl bg-[#FAFAFA] p-4 text-sm text-gray-600 ring-1 ring-inset ring-gray-100">
                  <p className="font-medium text-gray-900">Hi! I can help with this document.</p>
                  <p className="mt-1">
                    Ask me anything about what to provide or why it&apos;s needed. I keep it
                    simple — no legal jargon.
                  </p>
                </div>
              )}

              {messages.map((m) => {
                const mine = m.role === "user";
                return (
                  <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={[
                        "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm",
                        mine
                          ? "rounded-br-md bg-[#2563EB] text-white"
                          : "rounded-bl-md bg-gray-100 text-gray-800",
                      ].join(" ")}
                    >
                      {messageText(m)}
                    </div>
                  </div>
                );
              })}

              {showTyping && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-gray-100 px-3.5 py-3">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-gray-400"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {status === "error" && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-red-50 px-3.5 py-2.5 text-sm ring-1 ring-inset ring-red-100">
                    <p className="flex items-center gap-1.5 font-medium text-[#EF4444]">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
                      Couldn&apos;t get a reply
                    </p>
                    <p className="mt-0.5 text-[13px] text-red-600/90">
                      {error?.message || "The AI service didn't respond. Please try again."}
                    </p>
                    <button
                      type="button"
                      onClick={() => regenerate()}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-[#EF4444] ring-1 ring-inset ring-red-200 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444]/40"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Try again
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Starter chips */}
        {isEmpty && (
          <div className="flex flex-wrap gap-2 px-5 pb-2">
            {STARTERS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => send(q)}
                className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-200 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-[#2563EB]"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2 border-t border-gray-200 px-4 py-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={busy || loadingHistory}
            placeholder="Ask about this document…"
            className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || busy || loadingHistory}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Send"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <SendHorizontal className="h-4 w-4" />
            )}
          </button>
        </form>
      </motion.aside>
    </div>
  );
}
