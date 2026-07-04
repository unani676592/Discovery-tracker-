"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  BellRing,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { generateReminder, saveReminder } from "@/app/(app)/dashboard/actions";

interface Props {
  matterId: string;
  clientName: string;
  outstandingCount: number;
  deadline: string | null;
}

type Phase = "generating" | "ready" | "saving" | "saved" | "error";

export function GenerateReminder({
  matterId,
  clientName,
  outstandingCount,
  deadline,
}: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("generating");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const disabled = outstandingCount === 0;

  const run = useCallback(async () => {
    setPhase("generating");
    setError(null);
    setCopied(false);
    const res = await generateReminder(matterId);
    if (!res.ok || !res.message) {
      setError(res.error ?? "Something went wrong.");
      setPhase("error");
      return;
    }
    setMessage(res.message);
    setPhase("ready");
  }, [matterId]);

  function openModal() {
    if (disabled) return;
    setOpen(true);
    void run();
  }

  function closeModal() {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Couldn't copy to the clipboard.");
    }
  }

  async function save() {
    setPhase("saving");
    setError(null);
    const res = await saveReminder(matterId, message);
    if (!res.ok) {
      setError(res.error ?? "Could not save the reminder.");
      setPhase("ready");
      return;
    }
    setPhase("saved");
    setTimeout(() => {
      startTransition(() => router.refresh());
      setOpen(false);
    }, 1100);
  }

  const busy = phase === "generating" || phase === "saving";

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        disabled={disabled}
        title={disabled ? "No outstanding documents" : "Draft an AI reminder"}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
      >
        <Sparkles className="h-4 w-4" />
        Generate reminder
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
              onClick={busy ? undefined : closeModal}
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              className="relative w-full rounded-t-2xl bg-white p-6 shadow-xl sm:max-w-lg sm:rounded-2xl"
              initial={{ y: 28, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 28, opacity: 0, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50">
                      <Sparkles className="h-4 w-4 text-[#2563EB]" />
                    </span>
                    <h3 className="text-base font-semibold text-gray-900">AI reminder</h3>
                  </div>
                  <p className="mt-1.5 text-sm text-gray-500">
                    For {clientName} · {outstandingCount} outstanding{" "}
                    {outstandingCount === 1 ? "document" : "documents"}
                    {deadline ? ` · due ${deadline}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={busy}
                  className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600 disabled:opacity-40"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Body */}
              <div className="mt-4">
                {phase === "generating" ? (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-[#FAFAFA] py-12 text-center ring-1 ring-inset ring-gray-100">
                    <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
                    <p className="text-sm text-gray-500">Drafting a reminder…</p>
                  </div>
                ) : phase === "error" ? (
                  <div className="flex flex-col items-center gap-3 rounded-xl bg-red-50 py-10 text-center ring-1 ring-inset ring-red-100">
                    <AlertCircle className="h-6 w-6 text-[#EF4444]" />
                    <p className="max-w-xs text-sm text-[#EF4444]">{error}</p>
                    <button
                      type="button"
                      onClick={run}
                      className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Try again
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl bg-[#FAFAFA] p-4 text-sm leading-relaxed text-gray-800 ring-1 ring-inset ring-gray-100">
                      {message}
                    </div>
                    {error && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-[#EF4444] ring-1 ring-inset ring-red-100">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}
                    {phase === "saved" && (
                      <motion.p
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 flex items-center gap-1.5 text-sm font-medium text-[#22C55E]"
                      >
                        <Check className="h-4 w-4" /> Reminder saved
                      </motion.p>
                    )}
                  </>
                )}
              </div>

              {/* Footer actions */}
              {(phase === "ready" || phase === "saving") && (
                <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={run}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 ring-1 ring-inset ring-gray-200 transition-colors hover:bg-gray-50 disabled:opacity-40"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Regenerate
                  </button>
                  <button
                    type="button"
                    onClick={copy}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 ring-1 ring-inset ring-gray-200 transition-colors hover:bg-gray-50 disabled:opacity-40"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-[#22C55E]" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" /> Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={save}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {phase === "saving" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <BellRing className="h-4 w-4" />
                    )}
                    Save reminder
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
