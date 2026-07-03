"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { Mail, ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { AuthField } from "./AuthField";

const schema = z.object({
  email: z
    .string()
    .min(1, "Email address is required")
    .email("Enter a valid email address"),
});

type Values = z.infer<typeof schema>;

const field = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: async (values) => {
      const parsed = schema.safeParse(values);
      if (parsed.success) return { values: parsed.data, errors: {} };
      const fieldErrors: Record<string, { type: string; message: string }> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as string;
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = { type: "validation", message: issue.message };
        }
      }
      return { values: {}, errors: fieldErrors };
    },
    defaultValues: { email: "" },
  });

  async function onSubmit(values: Values) {
    // Auth is out of scope — mock sending a reset link, then show confirmation.
    await new Promise((r) => setTimeout(r, 900));
    setSentTo(values.email);
  }

  return (
    <AnimatePresence mode="wait">
      {sentTo ? (
        /* ─────────── Success state ─────────── */
        <motion.div
          key="sent"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8"
          role="status"
          aria-live="polite"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
            <MailCheck className="h-6 w-6" />
          </span>
          <h3 className="mt-5 text-[20px] font-bold text-[#0F172A]">Check your email</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-[#475569]">
            We sent a password reset link to{" "}
            <span className="font-semibold text-[#0F172A]">{sentTo}</span>. Follow the
            link in that email to set a new password.
          </p>

          <div className="mt-7 space-y-3">
            <button
              type="button"
              onClick={() => setSentTo(null)}
              className="text-[14px] font-semibold text-[#2563EB] underline-offset-4 hover:underline"
            >
              Use a different email
            </button>
            <p className="text-[14px] text-[#475569]">
              Didn&apos;t get it? Check your spam folder or{" "}
              <button
                type="button"
                onClick={() => onSubmit({ email: sentTo })}
                className="font-semibold text-[#2563EB] underline-offset-4 hover:underline"
              >
                resend the link
              </button>
              .
            </p>
          </div>

          <Link
            href="/login"
            className="mt-8 inline-flex items-center gap-2 text-[14px] font-semibold text-[#475569] transition-colors hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to log in
          </Link>
        </motion.div>
      ) : (
        /* ─────────── Request form ─────────── */
        <motion.form
          key="form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -8 }}
        >
          <motion.div custom={0} variants={field} initial="hidden" animate="visible">
            <label htmlFor="email" className="mb-2 block text-[14px] font-semibold text-[#0F172A]">
              Email address
            </label>
            <AuthField
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              icon={Mail}
              invalid={!!errors.email}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              {...register("email")}
            />
            <p
              id="email-error"
              aria-live="polite"
              className="mt-1.5 min-h-[18px] text-[13px] font-medium text-[#EF4444]"
            >
              {errors.email?.message}
            </p>
          </motion.div>

          <motion.button
            custom={1}
            variants={field}
            initial="hidden"
            animate="visible"
            type="submit"
            disabled={isSubmitting}
            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
            whileTap={{ scale: 0.99 }}
            transition={{ duration: 0.25 }}
            className="mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-[14px] bg-[#2563EB] text-[16px] font-semibold text-white shadow-[0_10px_25px_rgba(37,99,235,0.25)] transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/30"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Sending link…
              </>
            ) : (
              "Send reset link"
            )}
          </motion.button>

          <motion.div custom={2} variants={field} initial="hidden" animate="visible" className="mt-6">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#475569] transition-colors hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to log in
            </Link>
          </motion.div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
