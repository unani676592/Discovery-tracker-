"use client";

import { motion } from "framer-motion";
import { SignupMarketing } from "./SignupMarketing";
import { SignupForm } from "./SignupForm";

const EASE = [0.22, 1, 0.36, 1] as const;

export function SignupScreen() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="flex min-h-screen flex-col bg-[#FAFAFA] lg:h-screen lg:flex-row lg:overflow-hidden"
    >
      {/* Left: marketing panel */}
      <SignupMarketing />

      {/* Right: sign-up form, vertically centered */}
      <motion.section
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
        className="relative flex flex-1 items-center justify-center bg-white px-6 py-12 sm:px-12 lg:h-screen lg:w-1/2"
      >
        <div className="mx-auto w-full max-w-[440px]">
          <h2 className="text-[2rem] font-bold leading-[1.1] tracking-tight text-[#0F172A] sm:text-[2.25rem]">
            Create your account
          </h2>
          <p className="mt-1.5 text-[15px] text-[#64748B]">
            Start your free trial today. No credit card required.
          </p>

          <SignupForm />
        </div>
      </motion.section>
    </motion.main>
  );
}
