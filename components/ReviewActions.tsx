"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle, XCircle, Loader2, X } from "lucide-react";
import type { DocumentStatus } from "@/lib/types";

interface Props {
  documentId: string;
  status: DocumentStatus;
}

const ACTIONS: {
  target: DocumentStatus;
  label: string;
  icon: typeof CheckCircle2;
  className: string;
  requiresNote?: boolean;
}[] = [
  {
    target: "Approved",
    label: "Approve",
    icon: CheckCircle2,
    className: "text-green-700 hover:bg-green-50 ring-green-200",
  },
  {
    target: "Needs Fix",
    label: "Needs Fix",
    icon: AlertTriangle,
    className: "text-amber-700 hover:bg-amber-50 ring-amber-200",
    requiresNote: true,
  },
  {
    target: "Rejected",
    label: "Reject",
    icon: XCircle,
    className: "text-red-700 hover:bg-red-50 ring-red-200",
    requiresNote: true,
  },
];

// Per-target accent tokens for the note modal (Warning for Needs Fix, Danger for Reject).
const MODAL = {
  "Needs Fix": {
    heading: "What needs to be fixed?",
    hint: "This note is shown to the client so they know how to correct the document.",
    placeholder: "e.g. The statement is missing February — please re-upload the full range.",
    accent: "#F59E0B",
    confirmClass: "bg-[#F59E0B] hover:bg-amber-600",
    confirmLabel: "Send back for fix",
    icon: AlertTriangle,
  },
  Rejected: {
    heading: "Reject this document?",
    hint: "Explain why it was rejected. This reason is shown to the client.",
    placeholder: "e.g. This is a screenshot of a login page, not the statement itself.",
    accent: "#EF4444",
    confirmClass: "bg-[#EF4444] hover:bg-red-600",
    confirmLabel: "Reject document",
    icon: XCircle,
  },
} as const;

export function ReviewActions({ documentId, status }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState<DocumentStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalTarget, setModalTarget] = useState<"Needs Fix" | "Rejected" | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!modalTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalTarget]);

  async function apply(target: DocumentStatus, reviewer_notes: string | null) {
    setError(null);
    setBusy(target);
    // Lazy-load the Supabase browser client so supabase-js stays out of the
    // /dashboard initial bundle — it's only needed on a review action.
    const { supabase } = await import("@/lib/supabase");
    const { error: updateError } = await supabase
      .from("document_requests")
      .update({ status: target, reviewer_notes })
      .eq("id", documentId);
    setBusy(null);

    if (updateError) {
      setError(updateError.message);
      return;
    }
    startTransition(() => router.refresh());
  }

  function onAction(target: DocumentStatus, requiresNote?: boolean) {
    if (requiresNote) {
      setNote("");
      setModalTarget(target as "Needs Fix" | "Rejected");
      return;
    }
    void apply(target, null);
  }

  function confirmNote() {
    if (!modalTarget) return;
    const target = modalTarget;
    const reviewer_notes = note.trim() || null;
    setModalTarget(null);
    void apply(target, reviewer_notes);
  }

  const cfg = modalTarget ? MODAL[modalTarget] : null;
  const ModalIcon = cfg?.icon;

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1">
        {ACTIONS.map(({ target, label, icon: Icon, className, requiresNote }) => {
          const isActive = status === target;
          const loading = busy === target;
          return (
            <button
              key={target}
              type="button"
              disabled={isPending || busy !== null || isActive}
              onClick={() => onAction(target, requiresNote)}
              aria-label={isActive ? `Already ${label}` : `${label} document`}
              title={isActive ? `Already ${label}` : label}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium ring-1 ring-inset transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 ${className}`}
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              ) : (
                <Icon className="h-3.5 w-3.5" aria-hidden />
              )}
              {label}
            </button>
          );
        })}
      </div>
      {error && <p className="text-xs text-[#EF4444]">{error}</p>}

      {/* Review note modal — replaces the native prompt() */}
      {cfg && ModalIcon && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 text-left sm:items-center sm:p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={() => setModalTarget(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={cfg.heading}
            className="relative w-full rounded-t-2xl bg-white p-6 shadow-xl sm:max-w-md sm:rounded-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${cfg.accent}1A`, color: cfg.accent }}
                >
                  <ModalIcon className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="text-base font-semibold text-gray-900">{cfg.heading}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalTarget(null)}
                aria-label="Cancel"
                className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-500">{cfg.hint}</p>

            <label htmlFor="review-note" className="sr-only">
              {cfg.heading}
            </label>
            <textarea
              id="review-note"
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder={cfg.placeholder}
              className="mt-3 w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2"
              style={{ ["--tw-ring-color" as string]: `${cfg.accent}40` }}
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalTarget(null)}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-gray-600 ring-1 ring-inset ring-gray-200 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmNote}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${cfg.confirmClass}`}
              >
                {cfg.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
