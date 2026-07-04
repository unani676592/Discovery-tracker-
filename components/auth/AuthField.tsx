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
 * A single form input with a leading Lucide icon. The border, background and
 * focus ring live on the wrapper so the icon and input share one surface.
 * 44px tall (h-11), rounded-lg, gray-200 border, Primary #2563EB focus ring.
 */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(
  function AuthField({ icon: Icon, trailing, invalid, className, ...props }, ref) {
    return (
      <div
        className={[
          "group flex h-11 items-center gap-2.5 rounded-lg border bg-white px-3.5",
          "transition-all duration-200",
          invalid
            ? "border-[#EF4444] focus-within:border-[#EF4444] focus-within:ring-2 focus-within:ring-[#EF4444]/20"
            : "border-gray-200 hover:border-gray-300 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/20",
        ].join(" ")}
      >
        <Icon
          aria-hidden
          className={[
            "h-[18px] w-[18px] shrink-0 transition-colors",
            invalid ? "text-[#EF4444]" : "text-gray-400 group-focus-within:text-[#2563EB]",
          ].join(" ")}
        />
        <input
          ref={ref}
          className={[
            "min-w-0 flex-1 bg-transparent text-[15px] text-gray-900",
            "outline-none placeholder:text-gray-400",
            className ?? "",
          ].join(" ")}
          {...props}
        />
        {trailing}
      </div>
    );
  },
);
