"use client";

import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { DashboardMockup } from "@/components/landing/DashboardMockup";
import { AuthLogo } from "./AuthLogo";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The compact left marketing panel shared by the Login and Forgot Password
 * screens: logo, headline, product preview, and the trust statement. Slides in
 * from the left on load (spec: translateX(-40px) → 0, 0.8s).
 */
export function MarketingAside() {
  return (
    <motion.section
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="relative hidden flex-col justify-between overflow-hidden px-8 py-10 sm:px-12 lg:flex lg:w-1/2 lg:py-12"
    >
      {/* subtle blue radial gradient wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(70% 55% at 25% 15%, rgba(37,99,235,0.10) 0%, rgba(37,99,235,0) 60%), radial-gradient(55% 45% at 90% 30%, rgba(37,99,235,0.06) 0%, rgba(37,99,235,0) 55%)",
        }}
      />

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <AuthLogo />
      </motion.div>

      {/* Hero copy + product preview */}
      <div className="max-w-xl py-12 lg:py-8">
        <h1 className="text-[2.5rem] font-bold leading-[1.08] tracking-tight text-[#0F172A] sm:text-[3.25rem]">
          Smarter discovery.
          <br />
          Stronger cases.
        </h1>
        <p className="mt-5 max-w-md text-[18px] leading-relaxed text-[#475569]">
          Discovery Tracker helps law firms and clients collect, organize, and
          manage documents with AI-powered guidance.
        </p>

        {/* Product preview — dashboard with floating mobile companion */}
        <div className="relative mt-12 hidden pr-4 md:block lg:mt-14">
          <DashboardMockup />
        </div>
      </div>

      {/* Trust statement */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
        className="flex items-center gap-3"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <p className="text-[14px] leading-snug text-[#475569]">
          Your data is encrypted, secure,
          <br className="hidden sm:block" /> and always confidential.
        </p>
      </motion.div>
    </motion.section>
  );
}
