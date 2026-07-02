"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Reveal } from "./Reveal";
import { CountUp } from "./CountUp";

export function CTABanner() {
  return (
    <section id="pricing" className="mx-auto max-w-[1200px] scroll-mt-24 px-6 py-16 sm:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-[#DBEAFE] via-blue-50 to-white p-10 sm:p-14">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#2563EB]/10 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Ready to simplify discovery?
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Join law firms and clients who are saving time and reducing stress with
                AI-powered discovery management.
              </p>
              <div className="mt-6 flex gap-8">
                <div>
                  <p className="text-2xl font-bold text-[#2563EB]">
                    <CountUp to={12} suffix="k+" />
                  </p>
                  <p className="text-xs text-slate-500">Documents tracked</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#2563EB]">
                    <CountUp to={98} suffix="%" />
                  </p>
                  <p className="text-xs text-slate-500">On-time completion</p>
                </div>
              </div>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
              <motion.div whileHover={{ scale: 1.04 }} transition={{ duration: 0.2 }}>
                <Link
                  href="/client"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-[#2563EB] px-6 py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-[#1E40AF] hover:shadow-xl sm:w-auto"
                >
                  Get Started
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} transition={{ duration: 0.2 }}>
                <a
                  href="#features"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-white px-6 py-3.5 text-[15px] font-semibold text-slate-700 ring-1 ring-inset ring-slate-200 transition-all hover:shadow-xl sm:w-auto"
                >
                  Book a Demo
                </a>
              </motion.div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
