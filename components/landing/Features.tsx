"use client";

import { motion } from "framer-motion";
import { FileCheck2, MessagesSquare, UploadCloud, LineChart } from "lucide-react";
import { Reveal } from "./Reveal";

const FEATURES = [
  {
    icon: FileCheck2,
    title: "Smart Document Checklist",
    body: "We create a personalized checklist of the documents your case needs, so nothing gets missed.",
    tint: "bg-blue-50 text-[#2563EB]",
  },
  {
    icon: MessagesSquare,
    title: "AI-Powered Guidance",
    body: "Our AI explains what to upload and why—so clients feel confident every step of the way.",
    tint: "bg-violet-50 text-violet-600",
  },
  {
    icon: UploadCloud,
    title: "Easy Uploads",
    body: "Upload from any device with a simple drag-and-drop experience. We handle the rest.",
    tint: "bg-green-50 text-[#22C55E]",
  },
  {
    icon: LineChart,
    title: "Paralegal Insights",
    body: "Paralegals get real-time visibility, AI reminders, and case health at a glance.",
    tint: "bg-amber-50 text-[#F59E0B]",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-[1200px] scroll-mt-24 px-6 py-28 sm:px-8">
      <Reveal>
        <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-[40px]">
          Everything you need to streamline discovery
        </h2>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, body, tint }, i) => (
          <Reveal key={title} delay={i * 0.1}>
            <motion.div
              whileHover={{ y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="group h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition-shadow duration-250 hover:shadow-[0_20px_45px_rgba(15,23,42,0.12)]"
            >
              <motion.span
                whileHover={{ scale: 1.1 }}
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tint}`}
              >
                <Icon className="h-6 w-6" />
              </motion.span>
              <h3 className="mt-5 text-[22px] font-semibold leading-snug text-slate-900">
                {title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-500">{body}</p>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
