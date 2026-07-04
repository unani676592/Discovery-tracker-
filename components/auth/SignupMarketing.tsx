"use client";

import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, Clock, FolderClosed } from "lucide-react";
import { AuthLogo } from "./AuthLogo";

const EASE = [0.22, 1, 0.36, 1] as const;

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Secure & Confidential",
    desc: "Encrypted and protected with enterprise-grade security.",
  },
  {
    icon: Clock,
    title: "Save Time",
    desc: "Automate document collection and reduce follow-ups with AI.",
  },
  {
    icon: FolderClosed,
    title: "Stay Organized",
    desc: "Track every required document from one workspace.",
  },
];

const cardIn = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: 0.35 + i * 0.1, ease: EASE },
  }),
};

export function SignupMarketing() {
  return (
    <motion.section
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="relative hidden overflow-hidden px-8 py-12 sm:px-14 lg:flex lg:w-1/2 lg:flex-col lg:justify-center"
    >
      {/* subtle blue radial gradient wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 45% at 25% 18%, rgba(37,99,235,0.10) 0%, rgba(37,99,235,0) 60%), radial-gradient(45% 40% at 95% 30%, rgba(37,99,235,0.06) 0%, rgba(37,99,235,0) 55%)",
        }}
      />

      <div className="flex w-full max-w-lg flex-col gap-8">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <AuthLogo />
        </motion.div>

        {/* Badge + heading + copy */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#2563EB]">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Discovery Management
          </span>

          <h1 className="mt-5 text-[2.25rem] font-bold leading-[1.1] tracking-tight text-[#0F172A] sm:text-[2.5rem] xl:text-[2.75rem]">
            Simplify discovery.
            <br />
            Save time.
            <br />
            <span className="text-[#2563EB]">Move cases forward.</span>
          </h1>

          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-[#64748B]">
            Join thousands of law firms and clients who trust Discovery Tracker to
            collect, organize, and manage documents with AI-powered guidance.
          </p>
        </div>

        {/* Feature cards */}
        <div className="grid gap-3">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              custom={i}
              variants={cardIn}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -3 }}
              className="flex items-center gap-4 rounded-[20px] border border-[#E2E8F0] bg-white/70 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_14px_32px_rgba(15,23,42,0.08)]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[15px] font-semibold text-[#0F172A]">{title}</p>
                <p className="mt-0.5 text-[13.5px] leading-snug text-[#64748B]">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
