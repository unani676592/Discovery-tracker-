"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Scale, Menu, X, ChevronDown } from "lucide-react";

const NAV_LINKS = [
  { label: "Product", href: "#features", hasCaret: true },
  { label: "For Clients", href: "#how-it-works" },
  { label: "For Paralegals", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Resources", href: "#footer", hasCaret: true },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={[
        "sticky top-0 z-50 transition-all duration-250",
        scrolled
          ? "border-b border-slate-200/80 bg-white/80 shadow-sm backdrop-blur-md"
          : "border-b border-transparent bg-white/0",
      ].join(" ")}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-6 sm:px-8"
      >
        {/* Left: logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white">
            <Scale className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[17px] font-bold tracking-tight text-slate-900">
            Discovery<span className="text-[#2563EB]">Tracker</span>
          </span>
        </Link>

        {/* Center: links */}
        <div className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="group inline-flex items-center gap-1 text-[15px] font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              {link.label}
              {link.hasCaret && (
                <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-y-0.5" />
              )}
            </a>
          ))}
        </div>

        {/* Right: actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/dashboard"
            className="rounded-lg px-4 py-2 text-[15px] font-semibold text-slate-600 transition-colors hover:text-slate-900"
          >
            Log in
          </Link>
          <motion.div whileHover={{ scale: 1.03 }} transition={{ duration: 0.2 }}>
            <Link
              href="/client"
              className="inline-flex items-center rounded-lg bg-[#2563EB] px-4 py-2 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF]"
            >
              Get Started Free
            </Link>
          </motion.div>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                <Link
                  href="/dashboard"
                  className="rounded-lg px-3 py-2.5 text-center text-[15px] font-semibold text-slate-700 ring-1 ring-inset ring-slate-200"
                >
                  Log in
                </Link>
                <Link
                  href="/client"
                  className="rounded-lg bg-[#2563EB] px-3 py-2.5 text-center text-[15px] font-semibold text-white"
                >
                  Get Started Free
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
