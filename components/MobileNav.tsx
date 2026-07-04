"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FolderCheck, LogOut, Loader2 } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/client", label: "Portal", icon: FolderCheck },
];

/** Bottom navigation shown on mobile only; the sidebar takes over at lg. */
export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    const { createClient } = await import("@/lib/supabase/client");
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-gray-200 bg-white/95 backdrop-blur lg:hidden"
    >
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={[
              "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors",
              active ? "text-[#2563EB]" : "text-gray-500 hover:text-gray-700",
            ].join(" ")}
          >
            <Icon className="h-5 w-5" aria-hidden />
            {label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={signOut}
        disabled={signingOut}
        className="flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium text-gray-500 transition-colors hover:text-gray-700 disabled:opacity-60"
      >
        {signingOut ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        ) : (
          <LogOut className="h-5 w-5" aria-hidden />
        )}
        Sign out
      </button>
    </nav>
  );
}
