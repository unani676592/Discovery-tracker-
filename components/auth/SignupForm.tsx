"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { z } from "zod";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  Loader2,
  Users,
  Building2,
} from "lucide-react";
import { AuthField } from "./AuthField";
import { GoogleIcon } from "./GoogleIcon";
import { createClient } from "@/lib/supabase/client";

const PW_RULES = [
  { key: "upper", label: "Uppercase", test: (v: string) => /[A-Z]/.test(v) },
  { key: "lower", label: "Lowercase", test: (v: string) => /[a-z]/.test(v) },
  { key: "number", label: "Number", test: (v: string) => /[0-9]/.test(v) },
  { key: "special", label: "Special character", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;

const signupSchema = z.object({
  name: z.string().min(1, "Full name is required").min(2, "Enter your full name"),
  email: z
    .string()
    .min(1, "Email address is required")
    .email("Enter a valid work email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .refine((v) => PW_RULES.every((r) => r.test(v)), {
      message: "Password must meet all requirements below",
    }),
  role: z.enum(["firm", "client"]),
});

type SignupValues = z.infer<typeof signupSchema>;

// Stagger form fields in one after another (spec: 0.08s between fields).
const field = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: 0.15 + i * 0.05, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const ROLES = [
  {
    value: "firm" as const,
    icon: Users,
    title: "Law Firm / Paralegal",
    desc: "I work at a law firm",
  },
  {
    value: "client" as const,
    icon: Building2,
    title: "Client",
    desc: "I need help with my case",
  },
];

export function SignupForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: async (values) => {
      const parsed = signupSchema.safeParse(values);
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
    defaultValues: { name: "", email: "", password: "", role: "firm" },
  });

  const password = watch("password") ?? "";
  const role = watch("role");

  const workspace = (r: SignupValues["role"]) => (r === "client" ? "/client" : "/dashboard");

  async function onSubmit(values: SignupValues) {
    setSubmitError(null);
    setNotice(null);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        // Stored on the user's `user_metadata`; Supabase owns the JWT.
        data: { full_name: values.name, role: values.role },
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    });

    if (error) {
      setSubmitError(error.message);
      return;
    }

    // When email confirmation is enabled, signUp returns a user but no session
    // yet — tell them to confirm. Otherwise send them straight to their workspace.
    if (!data.session) {
      setNotice(
        "Account created! Check your email to confirm your address, then log in.",
      );
      return;
    }

    router.push(workspace(values.role));
    router.refresh();
  }

  async function handleGoogle() {
    setSubmitError(null);
    setNotice(null);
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-2.5">
      {/* Full name */}
      <motion.div custom={0} variants={field} initial="hidden" animate="visible">
        <label htmlFor="name" className="mb-1.5 block text-[14px] font-semibold text-[#0F172A]">
          Full name
        </label>
        <AuthField
          id="name"
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          icon={User}
          invalid={!!errors.name}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          {...register("name")}
        />
        <p id="name-error" aria-live="polite" className="mt-1 text-[13px] font-medium text-[#EF4444] empty:mt-0">
          {errors.name?.message}
        </p>
      </motion.div>

      {/* Work email */}
      <motion.div custom={1} variants={field} initial="hidden" animate="visible">
        <label htmlFor="email" className="mb-1.5 block text-[14px] font-semibold text-[#0F172A]">
          Email address
        </label>
        <AuthField
          id="email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
          icon={Mail}
          invalid={!!errors.email}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        <p id="email-error" aria-live="polite" className="mt-1 text-[13px] font-medium text-[#EF4444] empty:mt-0">
          {errors.email?.message}
        </p>
      </motion.div>

      {/* Password */}
      <motion.div custom={2} variants={field} initial="hidden" animate="visible">
        <label htmlFor="password" className="mb-1.5 block text-[14px] font-semibold text-[#0F172A]">
          Password
        </label>
        <AuthField
          id="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Create a password"
          icon={Lock}
          invalid={!!errors.password}
          aria-invalid={!!errors.password}
          aria-describedby="password-requirements"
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
        {/* Requirement checklist — each turns green as it becomes valid */}
        <div id="password-requirements" className="mt-2">
          <p className="text-[13px] text-[#94A3B8]">Must be at least 8 characters and include:</p>
          <ul className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1" aria-live="polite">
            {PW_RULES.map((rule) => {
              const met = rule.test(password);
              return (
                <li
                  key={rule.key}
                  className={[
                    "inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors",
                    met ? "text-[#22C55E]" : "text-[#94A3B8]",
                  ].join(" ")}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={met ? 3 : 2} />
                  {rule.label}
                </li>
              );
            })}
          </ul>
          {errors.password && (
            <p className="mt-1.5 text-[13px] font-medium text-[#EF4444]">{errors.password.message}</p>
          )}
        </div>
      </motion.div>

      {/* Role selection */}
      <motion.fieldset custom={3} variants={field} initial="hidden" animate="visible">
        <legend className="mb-1.5 text-[14px] font-semibold text-[#0F172A]">I am signing up as</legend>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {ROLES.map(({ value, icon: Icon, title, desc }) => {
            const selected = role === value;
            return (
              <motion.button
                key={value}
                type="button"
                onClick={() => setValue("role", value, { shouldValidate: true })}
                aria-pressed={selected}
                whileHover={{ y: -6 }}
                animate={{ scale: selected ? 1.02 : 1 }}
                transition={{ duration: 0.2 }}
                className={[
                  "flex items-start gap-3 rounded-[14px] border p-3 text-left transition-colors",
                  selected
                    ? "border-[#2563EB] bg-[#DBEAFE]/50 shadow-[0_0_0_4px_rgba(37,99,235,0.12)]"
                    : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:shadow-md",
                ].join(" ")}
              >
                <span
                  className={[
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
                    selected ? "bg-[#2563EB] text-white" : "bg-slate-100 text-[#94A3B8]",
                  ].join(" ")}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0">
                  <span
                    className={[
                      "block text-[14px] font-semibold",
                      selected ? "text-[#2563EB]" : "text-[#0F172A]",
                    ].join(" ")}
                  >
                    {title}
                  </span>
                  <span className="mt-0.5 block text-[13px] text-[#475569]">{desc}</span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.fieldset>

      {/* Form-level error */}
      {submitError && (
        <p role="alert" aria-live="assertive" className="text-[13px] font-medium text-[#EF4444]">
          {submitError}
        </p>
      )}

      {/* Success notice (email confirmation required) */}
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-[12px] border border-[#22C55E]/30 bg-[#22C55E]/10 px-3 py-2.5 text-[13px] font-medium text-[#15803D]"
        >
          {notice}
        </p>
      )}

      {/* Create account */}
      <motion.button
        custom={4}
        variants={field}
        initial="hidden"
        animate="visible"
        type="submit"
        disabled={isSubmitting}
        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.25 }}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-[14px] bg-[#2563EB] text-[16px] font-semibold text-white shadow-[0_10px_25px_rgba(37,99,235,0.25)] transition-colors hover:bg-[#1E40AF] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/30"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Creating account…
          </>
        ) : (
          "Create Account"
        )}
      </motion.button>

      {/* Divider */}
      <motion.div
        custom={5}
        variants={field}
        initial="hidden"
        animate="visible"
        className="flex items-center gap-4 py-0.5"
      >
        <span className="h-px flex-1 bg-[#E2E8F0]" />
        <span className="text-[13px] text-[#94A3B8]">or sign up with</span>
        <span className="h-px flex-1 bg-[#E2E8F0]" />
      </motion.div>

      {/* Google */}
      <motion.button
        custom={6}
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

      {/* Already have an account? — centered, directly under Google */}
      <motion.p
        custom={7}
        variants={field}
        initial="hidden"
        animate="visible"
        className="text-center text-[14px] text-[#64748B]"
      >
        Already have an account?{" "}
        <Link href="/login" className="group relative font-semibold text-[#2563EB]">
          Log in
          <span className="absolute -bottom-0.5 left-0 h-0.5 w-full origin-left scale-x-0 bg-[#2563EB] transition-transform duration-200 group-hover:scale-x-100" />
        </Link>
      </motion.p>
    </form>
  );
}
