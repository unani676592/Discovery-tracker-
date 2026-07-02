"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FolderCheck, Scale } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, hint: "Paralegal review" },
  { href: "/client", label: "Client Portal", icon: FolderCheck, hint: "Document checklist" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center gap-2.5 px-6 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white">
          <Scale className="h-5 w-5" />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-gray-900">Discovery Tracker</p>
          <p className="text-xs text-gray-500">Divorce Discovery</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1 px-3 py-2">
        {NAV.map(({ href, label, icon: Icon, hint }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={[
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-blue-50 text-[#2563EB]"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
              ].join(" ")}
            >
              <Icon className={active ? "h-5 w-5 text-[#2563EB]" : "h-5 w-5 text-gray-400"} />
              <span className="flex flex-col">
                <span className="font-medium">{label}</span>
                <span className="text-xs text-gray-400">{hint}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-6 py-4">
        <p className="text-xs text-gray-400">Phase 1 · No auth (demo)</p>
      </div>
    </aside>
  );
}
