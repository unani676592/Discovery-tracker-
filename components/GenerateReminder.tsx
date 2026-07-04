"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";

// Heavy modal (framer-motion + generate/save flow) — loaded only when the button
// is clicked, so it stays out of the /dashboard initial bundle.
const GenerateReminderModal = dynamic(
  () => import("@/components/GenerateReminderModal").then((m) => m.GenerateReminderModal),
  { ssr: false },
);

interface Props {
  matterId: string;
  clientName: string;
  outstandingCount: number;
  deadline: string | null;
}

export function GenerateReminder({ matterId, clientName, outstandingCount, deadline }: Props) {
  const [open, setOpen] = useState(false);
  const disabled = outstandingCount === 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        title={disabled ? "No outstanding documents" : "Draft an AI reminder"}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
      >
        <Sparkles className="h-4 w-4" />
        Generate reminder
      </button>

      {open && (
        <GenerateReminderModal
          matterId={matterId}
          clientName={clientName}
          outstandingCount={outstandingCount}
          deadline={deadline}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
