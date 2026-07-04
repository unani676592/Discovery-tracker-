"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FolderCheck, Scale, LogOut, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, hint: "Paralegal review" },
  { href: "/client", label: "Client Portal", icon: FolderCheck, hint: "Document checklist" },
];

export function Sidebar({ userEmail }: { userEmail: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-gray-200 bg-white lg:flex">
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

      {/* Footer: signed-in identity + sign out */}
      <div className="mt-auto border-t border-gray-100 px-3 py-3">
        <div className="flex items-center gap-2.5 px-3 py-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold uppercase text-[#2563EB]">
            {(userEmail ?? "?").charAt(0)}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-medium text-gray-900" title={userEmail ?? undefined}>
              {userEmail ?? "Signed in"}
            </p>
            <p className="text-xs text-gray-400">Paralegal</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900 disabled:opacity-60"
        >
          {signingOut ? (
            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
          ) : (
            <LogOut className="h-5 w-5 text-gray-400" />
          )}
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </aside>
  );
}
