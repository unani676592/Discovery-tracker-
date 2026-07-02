"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Clock, CheckCircle2 } from "lucide-react";
import { Reveal } from "./Reveal";

const BADGES = [
  {
    icon: ShieldCheck,
    title: "Secure & Confidential",
    body: "Your data is encrypted and protected.",
  },
  {
    icon: Clock,
    title: "Save Time",
    body: "Automate reminders and reduce follow-ups.",
  },
  {
    icon: CheckCircle2,
    title: "Stay Organized",
    body: "Track every document in one place.",
  },
];

export function TrustBadges() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pb-4 sm:px-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {BADGES.map(({ icon: Icon, title, body }, i) => (
          <Reveal key={title} delay={i * 0.1}>
            <motion.div
              whileHover="hover"
              className="group flex items-start gap-3"
            >
              <motion.span
                variants={{ hover: { scale: 1.08 } }}
                transition={{ duration: 0.2 }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#2563EB]"
              >
                <Icon className="h-5 w-5" />
              </motion.span>
              <div>
                <p className="font-semibold text-slate-900 transition-colors group-hover:text-[#2563EB]">
                  {title}
                </p>
                <p className="mt-0.5 text-sm text-slate-500">{body}</p>
              </div>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
