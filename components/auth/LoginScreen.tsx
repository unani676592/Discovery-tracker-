"use client";

import { motion } from "framer-motion";
import { MarketingAside } from "./MarketingAside";
import { LoginForm } from "./LoginForm";
import { AuthLogo } from "./AuthLogo";

const EASE = [0.22, 1, 0.36, 1] as const;

export function LoginScreen() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="flex min-h-screen flex-col bg-[#FAFAFA] lg:flex-row"
    >
      {/* Left: marketing panel — hidden below lg */}
      <MarketingAside />

      {/* Right: authentication column */}
      <motion.section
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
        className="relative flex min-h-screen flex-1 flex-col bg-white lg:w-1/2"
      >
        {/* Slim brand bar on mobile (marketing panel collapses to this) */}
        <div className="flex items-center border-b border-gray-200 px-6 py-4 lg:hidden">
          <AuthLogo />
        </div>

        {/* Vertically centered, scrolls gracefully when taller than the viewport */}
        <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10">
          <div className="mx-auto w-full max-w-[420px] space-y-8">
            {/* (a) Heading block */}
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-gray-900">
                Welcome back
              </h2>
              <p className="mt-2 text-gray-600">
                Sign in to your Discovery Tracker account.
              </p>
            </div>

            <LoginForm />
          </div>
        </div>
      </motion.section>
    </motion.main>
  );
}
