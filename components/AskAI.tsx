"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";
import type { DocumentRequest } from "@/lib/types";

// Heavy panel (@ai-sdk/react + ai + framer-motion) — loaded only when the drawer
// is first opened, so it stays out of the /client initial bundle.
const ChatDrawer = dynamic(
  () => import("@/components/ChatDrawer").then((m) => m.ChatDrawer),
  { ssr: false },
);

export function AskAI({ doc }: { doc: DocumentRequest }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#2563EB] ring-1 ring-inset ring-blue-200 transition-colors hover:bg-blue-50"
      >
        <Sparkles className="h-4 w-4" />
        Ask AI
      </button>

      {open && <ChatDrawer doc={doc} onClose={() => setOpen(false)} />}
    </>
  );
}
