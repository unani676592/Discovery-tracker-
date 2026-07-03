import Link from "next/link";
import { Scale } from "lucide-react";

/** The Discovery Tracker wordmark lockup, shared across the auth screens. */
export function AuthLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-sm">
        <Scale className="h-5 w-5" />
      </span>
      <span className="text-[19px] font-bold tracking-tight text-[#0F172A]">
        Discovery<span className="text-[#2563EB]">Tracker</span>
      </span>
    </Link>
  );
}
