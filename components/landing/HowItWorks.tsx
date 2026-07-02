"use client";

import { motion } from "framer-motion";
import { UserPlus, ListChecks, CloudUpload, TrendingUp } from "lucide-react";
import { Reveal } from "./Reveal";

const STEPS = [
  {
    icon: UserPlus,
    title: "Create Your Account",
    body: "Clients sign up and answer a few questions about their case.",
  },
  {
    icon: ListChecks,
    title: "Get Your Checklist",
    body: "We generate a custom list of discovery documents you need.",
  },
  {
    icon: CloudUpload,
    title: "Upload Documents",
    body: "Upload your documents securely from any device.",
  },
  {
    icon: TrendingUp,
    title: "We Keep Your Case Moving",
    body: "Paralegals track progress, send reminders, and keep everything on schedule.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-[1200px] scroll-mt-24 px-6 py-28 sm:px-8"
    >
      <Reveal>
        <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-[40px]">
          How Discovery Tracker Works
        </h2>
      </Reveal>

      <div className="relative mt-16">
        {/* Animated connecting line (horizontal on lg+) */}
        <div className="absolute left-0 right-0 top-8 hidden h-px lg:block">
          <div className="mx-auto h-full max-w-[80%] border-t-2 border-dashed border-slate-200" />
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            style={{ transformOrigin: "left" }}
            className="mx-auto -mt-px h-0.5 max-w-[80%] rounded-full bg-gradient-to-r from-[#2563EB] to-blue-300"
          />
        </div>

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 0.15}>
              <div className="relative flex flex-col items-center text-center">
                <div className="relative">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-200 bg-white text-[#2563EB] shadow-sm">
                    <Icon className="h-7 w-7" />
                  </span>
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white ring-4 ring-[#FAFAFA]">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 max-w-[15rem] text-sm leading-relaxed text-slate-500">
                  {body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
