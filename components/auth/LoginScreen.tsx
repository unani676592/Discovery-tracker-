"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MarketingAside } from "./MarketingAside";
import { LoginForm } from "./LoginForm";

const EASE = [0.22, 1, 0.36, 1] as const;

export function LoginScreen() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="flex min-h-screen flex-col bg-[#FAFAFA] lg:flex-row"
    >
      {/* Left: marketing panel */}
      <MarketingAside />

      {/* Right: authentication panel */}
      <motion.section
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
        className="relative flex flex-1 flex-col justify-center bg-white px-6 py-10 sm:px-12 lg:w-1/2"
      >
        {/* Top-right sign-up prompt */}
        <div className="absolute right-6 top-8 flex items-center gap-2 text-[14px] sm:right-12">
          <span className="hidden text-[#475569] sm:inline">
            Don&apos;t have an account?
          </span>
          <Link href="/signup" className="group relative font-semibold text-[#2563EB]">
            Sign up
            <span className="absolute -bottom-0.5 left-0 h-0.5 w-full origin-left scale-x-0 bg-[#2563EB] transition-transform duration-200 group-hover:scale-x-100" />
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[460px]">
          <h2 className="text-[2.5rem] font-bold leading-tight tracking-tight text-[#0F172A] sm:text-[2.75rem]">
            Welcome back
          </h2>
          <p className="mt-2 text-[18px] text-[#475569]">
            Sign in to your Discovery Tracker account
          </p>

          <LoginForm />

          <p className="mt-8 text-[14px] leading-relaxed text-[#475569]">
            By signing in, you agree to our{" "}
            <a href="#" className="font-semibold text-[#2563EB] hover:underline">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="font-semibold text-[#2563EB] hover:underline">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </motion.section>
    </motion.main>
  );
}
