"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle, XCircle, Loader2 } from "lucide-react";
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

export function ReviewActions({ documentId, status }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState<DocumentStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function review(target: DocumentStatus, requiresNote?: boolean) {
    setError(null);
    let reviewer_notes: string | null = null;
    if (requiresNote) {
      const note = window.prompt(
        target === "Needs Fix"
          ? "What needs to be fixed? (shown to the client)"
          : "Reason for rejection (shown to the client):",
      );
      if (note === null) return; // cancelled
      reviewer_notes = note.trim() || null;
    }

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
              onClick={() => review(target, requiresNote)}
              title={isActive ? `Already ${label}` : label}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium ring-1 ring-inset transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Icon className="h-3.5 w-3.5" />
              )}
              {label}
            </button>
          );
        })}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
