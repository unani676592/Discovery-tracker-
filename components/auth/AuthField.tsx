"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  icon: LucideIcon;
  /** Optional element rendered at the trailing edge (e.g. password show/hide). */
  trailing?: ReactNode;
  invalid?: boolean;
};

/**
 * A single form input with a leading Lucide icon and premium focus ring.
 * The border, background and focus glow live on the wrapper so the icon and
 * input share one bordered surface (spec: 56px height, 14px radius, blue glow).
 */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(
  function AuthField({ icon: Icon, trailing, invalid, className, ...props }, ref) {
    return (
      <div
        className={[
          "group flex h-14 items-center gap-3 rounded-[14px] border bg-white px-4",
          "transition-all duration-200",
          invalid
            ? "border-[#EF4444] focus-within:border-[#EF4444] focus-within:shadow-[0_0_0_4px_rgba(239,68,68,0.15)]"
            : "border-[#E2E8F0] hover:border-[#CBD5E1] focus-within:border-[#2563EB] focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.15)]",
        ].join(" ")}
      >
        <Icon
          aria-hidden
          className={[
            "h-5 w-5 shrink-0 transition-colors",
            invalid
              ? "text-[#EF4444]"
              : "text-[#94A3B8] group-focus-within:text-[#2563EB]",
          ].join(" ")}
        />
        <input
          ref={ref}
          className={[
            "min-w-0 flex-1 bg-transparent text-[16px] font-normal text-[#0F172A]",
            "outline-none placeholder:text-[#94A3B8]",
            className ?? "",
          ].join(" ")}
          {...props}
        />
        {trailing}
      </div>
    );
  }
);
