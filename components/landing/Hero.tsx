"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { DashboardMockup } from "./DashboardMockup";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* subtle blue radial gradient background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 50% at 30% 20%, rgba(37,99,235,0.10) 0%, rgba(37,99,235,0) 60%), radial-gradient(50% 40% at 85% 10%, rgba(37,99,235,0.06) 0%, rgba(37,99,235,0) 55%)",
        }}
      />

      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 py-20 sm:px-8 lg:grid-cols-2 lg:gap-8 lg:py-28">
        {/* Left */}
        <div>
          <motion.span
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#1E40AF]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Discovery Management
          </motion.span>

          <motion.h1
            custom={0.1}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-5 text-[2.75rem] font-bold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl"
          >
            Make discovery fast, clear, and{" "}
            <span className="text-[#2563EB]">stress-free.</span>
          </motion.h1>

          <motion.p
            custom={0.25}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600"
          >
            Discovery Tracker helps divorce clients easily collect the right documents
            while giving paralegals complete visibility and AI assistance to keep cases
            moving forward.
          </motion.p>

          <motion.div
            custom={0.35}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <motion.div whileHover={{ scale: 1.03 }} transition={{ duration: 0.2 }}>
              <Link
                href="/signup"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-blue-600/20 transition-colors hover:bg-[#1E40AF] sm:w-auto"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} transition={{ duration: 0.2 }}>
              <a
                href="#how-it-works"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-[15px] font-semibold text-slate-700 ring-1 ring-inset ring-slate-200 transition-colors hover:bg-slate-50 sm:w-auto"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
                  <Play className="h-2.5 w-2.5 fill-current" />
                </span>
                See How It Works
              </a>
            </motion.div>
          </motion.div>
        </div>

        {/* Right: product mockup */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] as const }}
          className="lg:pl-6"
        >
          <DashboardMockup />
        </motion.div>
      </div>
    </section>
  );
}
