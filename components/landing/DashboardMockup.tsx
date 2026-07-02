"use client";

import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  Activity,
  MessageSquare,
  Users,
  BarChart3,
  Settings,
  Landmark,
  Receipt,
  Wallet,
  PiggyBank,
  UploadCloud,
  Home as HomeIcon,
  MoreHorizontal,
} from "lucide-react";

type MockStatus = "Uploaded" | "Missing" | "Needs Fix";

const STATUS_PILL: Record<MockStatus, string> = {
  Uploaded: "bg-green-50 text-green-600 ring-1 ring-inset ring-green-100",
  Missing: "bg-red-50 text-red-500 ring-1 ring-inset ring-red-100",
  "Needs Fix": "bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-100",
};

const CHECKLIST: { icon: typeof Landmark; title: string; sub: string; status: MockStatus }[] = [
  { icon: Landmark, title: "Bank Statements", sub: "Last 3 months", status: "Uploaded" },
  { icon: Receipt, title: "Tax Returns (2023)", sub: "Full year tax return", status: "Missing" },
  { icon: Wallet, title: "Pay Stubs", sub: "Last 2 months", status: "Uploaded" },
  { icon: PiggyBank, title: "Retirement Statements", sub: "All account statements", status: "Needs Fix" },
];

const SIDEBAR = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: FileText, label: "Documents" },
  { icon: Activity, label: "Activity" },
  { icon: MessageSquare, label: "Messages" },
  { icon: Users, label: "Clients" },
  { icon: BarChart3, label: "Reports" },
  { icon: Settings, label: "Settings" },
];

function ProgressRing({ value }: { value: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-14 w-14">
      <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#E2E8F0" strokeWidth="6" />
        <motion.circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="#2563EB"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - value / 100) }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.6 }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-900">
        {value}%
      </span>
    </div>
  );
}

function StatusPill({ status }: { status: MockStatus }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_PILL[status]}`}>
      {status}
    </span>
  );
}

export function DashboardMockup() {
  return (
    <div className="relative">
      {/* Desktop dashboard card */}
      <motion.div
        animate={{ y: [-8, 8, -8] }}
        transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_60px_-15px_rgba(15,23,42,0.25)]"
      >
        {/* window chrome */}
        <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
        </div>

        <div className="flex">
          {/* sidebar */}
          <div className="hidden w-40 shrink-0 flex-col gap-0.5 border-r border-slate-100 p-3 sm:flex">
            <div className="mb-2 flex items-center gap-1.5 px-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded bg-[#2563EB] text-[9px] font-bold text-white">
                DT
              </span>
              <span className="text-[11px] font-bold text-slate-800">DiscoveryTracker</span>
            </div>
            {SIDEBAR.map(({ icon: Icon, label, active }) => (
              <div
                key={label}
                className={[
                  "flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] font-medium",
                  active ? "bg-blue-50 text-[#2563EB]" : "text-slate-500",
                ].join(" ")}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </div>
            ))}
          </div>

          {/* main */}
          <div className="min-w-0 flex-1 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-slate-900">Dashboard</p>
              <div className="flex gap-1.5">
                <span className="h-6 w-6 rounded-md bg-slate-100" />
                <span className="h-6 w-6 rounded-md bg-slate-100" />
              </div>
            </div>

            {/* welcome + progress */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <p className="text-[13px] font-semibold text-slate-900">Welcome back, Sarah 👋</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                You&apos;re 68% through your financial discovery.
              </p>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <motion.div
                    className="h-full rounded-full bg-[#2563EB]"
                    initial={{ width: 0 }}
                    whileInView={{ width: "68%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                  />
                </div>
                <span className="text-[10px] font-semibold text-slate-500">68%</span>
              </div>
            </div>

            {/* stat row */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { n: "12", l: "Uploaded" },
                { n: "3", l: "Needs review" },
                { n: "5", l: "Remaining" },
              ].map((s) => (
                <div key={s.l} className="rounded-lg border border-slate-100 p-2 text-center">
                  <p className="text-sm font-bold text-slate-900">{s.n}</p>
                  <p className="text-[9px] text-slate-400">{s.l}</p>
                </div>
              ))}
            </div>

            {/* checklist */}
            <div className="mt-3 flex items-center justify-between">
              <p className="text-[11px] font-semibold text-slate-700">Your Document Checklist</p>
              <span className="text-[10px] font-medium text-[#2563EB]">View all</span>
            </div>
            <div className="mt-1.5 space-y-1.5">
              {CHECKLIST.map(({ icon: Icon, title, sub, status }) => (
                <div
                  key={title}
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-2.5 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-slate-500">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold text-slate-800">{title}</p>
                      <p className="text-[9px] text-slate-400">{sub}</p>
                    </div>
                  </div>
                  <StatusPill status={status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating mobile preview */}
      <motion.div
        animate={{ y: [8, -8, 8] }}
        transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
        className="absolute -bottom-8 -right-4 hidden w-48 overflow-hidden rounded-[1.75rem] border-4 border-slate-900/90 bg-white shadow-[0_30px_50px_-12px_rgba(15,23,42,0.35)] sm:block"
      >
        <div className="bg-white px-3 pb-3 pt-4">
          <div className="mb-2 flex items-center gap-1.5">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-[#2563EB] text-[7px] font-bold text-white">
              DT
            </span>
            <span className="text-[9px] font-bold text-slate-800">DiscoveryTracker</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-900">Hi, Sarah 👋</p>
              <p className="text-[8px] text-slate-400">You&apos;re 68% complete</p>
            </div>
            <ProgressRing value={68} />
          </div>

          <p className="mt-2 text-[8px] font-semibold uppercase tracking-wide text-slate-400">
            Document Checklist
          </p>
          <div className="mt-1 space-y-1">
            {CHECKLIST.map(({ icon: Icon, title, sub, status }) => (
              <div
                key={title}
                className="flex items-center justify-between rounded-md border border-slate-100 px-1.5 py-1"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <Icon className="h-3 w-3 shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <p className="truncate text-[8px] font-semibold text-slate-700">{title}</p>
                    <p className="truncate text-[7px] text-slate-400">{sub}</p>
                  </div>
                </div>
                <StatusPill status={status} />
              </div>
            ))}
          </div>

          <div className="mt-2 flex items-center justify-center gap-1 rounded-lg bg-[#2563EB] py-1.5 text-[9px] font-semibold text-white">
            <UploadCloud className="h-3 w-3" /> Upload Document
          </div>

          <div className="mt-2 flex items-center justify-around border-t border-slate-100 pt-1.5 text-slate-400">
            <HomeIcon className="h-3.5 w-3.5 text-[#2563EB]" />
            <FileText className="h-3.5 w-3.5" />
            <MessageSquare className="h-3.5 w-3.5" />
            <MoreHorizontal className="h-3.5 w-3.5" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
