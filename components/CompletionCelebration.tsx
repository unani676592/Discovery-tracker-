"use client";

import { motion } from "framer-motion";
import { PartyPopper, CheckCircle2 } from "lucide-react";

/**
 * Tasteful 100%-complete celebration for the client portal: the progress ring
 * animates to full and a short congratulatory message appears. No confetti.
 */
export function CompletionCelebration({
  clientName,
  total,
}: {
  clientName: string;
  total: number;
}) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const firstName = clientName.split(" ")[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="overflow-hidden rounded-xl border border-[#22C55E]/30 bg-gradient-to-br from-[#22C55E]/10 to-white p-6 shadow-sm"
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-24 w-24 shrink-0">
          <svg viewBox="0 0 88 88" className="h-24 w-24 -rotate-90" aria-hidden>
            <circle cx="44" cy="44" r={r} fill="none" stroke="#DCFCE7" strokeWidth="8" />
            <motion.circle
              cx="44"
              cy="44"
              r={r}
              fill="none"
              stroke="#22C55E"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={c}
              initial={{ strokeDashoffset: c }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 1.1, ease: "easeOut" }}
            />
          </svg>
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.9, type: "spring", stiffness: 260, damping: 16 }}
            className="absolute inset-0 flex items-center justify-center text-[#22C55E]"
          >
            <CheckCircle2 className="h-10 w-10" aria-hidden />
          </motion.span>
        </div>
        <div className="text-center sm:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22C55E]/15 px-2.5 py-1 text-xs font-semibold text-[#15803D]">
            <PartyPopper className="h-3.5 w-3.5" aria-hidden />
            100% complete
          </span>
          <h3 className="mt-2 text-xl font-semibold text-gray-900">
            Discovery complete — nice work, {firstName}!
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            All {total} requested {total === 1 ? "document has" : "documents have"} been approved.
            Your legal team has everything they need.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
