"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { z } from "zod";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthField } from "./AuthField";
import { GoogleIcon } from "./GoogleIcon";
import { createClient } from "@/lib/supabase/client";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required")
    .email("Enter a valid email address"),
  // Login only checks presence — complexity is enforced at sign-up, not here.
  password: z.string().min(1, "Password is required"),
  remember: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

// Stagger the fields in one after another (spec: 0.08s between fields).
const field = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState(false);

  // Surface the error the OAuth callback redirects back with (?error=oauth).
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("error") === "oauth") {
      setSubmitError("Google sign-in failed. Please try again.");
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    // Lightweight resolver so we don't add @hookform/resolvers as a dependency.
    resolver: async (values) => {
      const parsed = loginSchema.safeParse(values);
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
    defaultValues: { email: "", password: "", remember: false },
  });

  async function onSubmit(values: LoginValues) {
    setSubmitError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      // Supabase returns a generic "Invalid login credentials" for both a
      // wrong password and an unknown email — surface a friendly version.
      setSubmitError(
        error.message === "Invalid login credentials"
          ? "Incorrect email or password. Please try again."
          : error.message,
      );
      return;
    }

    // Session cookie is set — send the paralegal to their dashboard.
    router.push("/dashboard");
    router.refresh();
  }

  async function handleGoogle() {
    setSubmitError(null);
    setOauthLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
    // On success the browser is already navigating to Google; only reset on error.
    if (error) {
      setSubmitError(error.message);
      setOauthLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
      {/* Email */}
      <motion.div custom={0} variants={field} initial="hidden" animate="visible">
        <label
          htmlFor="email"
          className="mb-2 block text-[14px] font-semibold text-[#0F172A]"
        >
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

      {/* Password */}
      <motion.div custom={1} variants={field} initial="hidden" animate="visible">
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="password" className="text-[14px] font-semibold text-[#0F172A]">
            Password
          </label>
          <Link
            href="/forgot-password"
            className="text-[14px] font-semibold text-[#2563EB] underline-offset-4 transition-colors hover:text-[#1E40AF] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <AuthField
          id="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Enter your password"
          icon={Lock}
          invalid={!!errors.password}
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="rounded-md p-1 text-[#94A3B8] transition-colors hover:text-[#475569] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          }
        />
        <p
          id="password-error"
          aria-live="polite"
          className="mt-1.5 min-h-[18px] text-[13px] font-medium text-[#EF4444]"
        >
          {errors.password?.message}
        </p>
      </motion.div>

      {/* Remember me */}
      <motion.label
        custom={2}
        variants={field}
        initial="hidden"
        animate="visible"
        className="flex w-fit cursor-pointer items-center gap-2.5 text-[14px] text-[#475569]"
      >
        <input
          type="checkbox"
          {...register("remember")}
          className="h-[18px] w-[18px] cursor-pointer rounded-[5px] border-[#E2E8F0] text-[#2563EB] accent-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
        />
        Remember me
      </motion.label>

      {/* Form-level error */}
      {submitError && (
        <p role="alert" aria-live="assertive" className="text-[13px] font-medium text-[#EF4444]">
          {submitError}
        </p>
      )}

      {/* Sign in */}
      <motion.button
        custom={3}
        variants={field}
        initial="hidden"
        animate="visible"
        type="submit"
        disabled={isSubmitting}
        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.25 }}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-[14px] bg-[#2563EB] text-[16px] font-semibold text-white shadow-[0_10px_25px_rgba(37,99,235,0.25)] transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/30"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </motion.button>

      {/* Divider */}
      <motion.div
        custom={4}
        variants={field}
        initial="hidden"
        animate="visible"
        className="flex items-center gap-4 py-1"
      >
        <span className="h-px flex-1 bg-[#E2E8F0]" />
        <span className="text-[13px] text-[#94A3B8]">or continue with</span>
        <span className="h-px flex-1 bg-[#E2E8F0]" />
      </motion.div>

      {/* Google */}
      <motion.button
        custom={5}
        variants={field}
        initial="hidden"
        animate="visible"
        type="button"
        onClick={handleGoogle}
        disabled={oauthLoading}
        whileHover={{ scale: oauthLoading ? 1 : 1.01 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.2 }}
        className="flex h-14 w-full items-center justify-center gap-3 rounded-[14px] border border-[#E2E8F0] bg-white text-[16px] font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
      >
        {oauthLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <GoogleIcon className="h-5 w-5" />
        )}
        Continue with Google
      </motion.button>
    </form>
  );
}
