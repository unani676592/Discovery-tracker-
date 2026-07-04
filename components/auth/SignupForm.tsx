"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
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

// The Supabase browser client (pulls in @supabase/ssr + supabase-js) is only
// needed when the user actually submits — lazy-import it so it stays out of the
// initial /signup bundle.
async function getSupabase() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

const PW_RULES = [
  { key: "length", label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { key: "upper", label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { key: "lower", label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { key: "number", label: "One number", test: (v: string) => /[0-9]/.test(v) },
  { key: "special", label: "One special character", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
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
      message: "Password must meet all the requirements below",
    }),
  role: z.enum(["firm", "client"]),
});

type SignupValues = z.infer<typeof signupSchema>;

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
  const [pwFocused, setPwFocused] = useState(false);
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

  const allMet = PW_RULES.every((r) => r.test(password));
  // Hidden by default; show while focused or non-empty, collapse when valid + blurred.
  const showPwReqs = pwFocused || (password.length > 0 && !allMet);

  const passwordReg = register("password");

  const workspace = (r: SignupValues["role"]) => (r === "client" ? "/client" : "/dashboard");

  async function onSubmit(values: SignupValues) {
    setSubmitError(null);
    setNotice(null);

    const supabase = await getSupabase();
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
    // yet — tell them to confirm. Otherwise send them to their workspace.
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
    const supabase = await getSupabase();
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {/* (b) Input fields */}
      <div className="space-y-5">
        {/* Full name */}
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-gray-900">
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
          {errors.name && (
            <p id="name-error" className="mt-1.5 text-[13px] font-medium text-[#EF4444]">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-900">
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
          {errors.email && (
            <p id="email-error" className="mt-1.5 text-[13px] font-medium text-[#EF4444]">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-900">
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
            {...passwordReg}
            onFocus={() => setPwFocused(true)}
            onBlur={(e) => {
              passwordReg.onBlur(e);
              setPwFocused(false);
            }}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="rounded-md p-1 text-gray-400 transition-colors hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
              >
                {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
              </button>
            }
          />

          {/* Requirement checklist — hidden until focused/typing, animates in/out */}
          <AnimatePresence initial={false}>
            {showPwReqs && (
              <motion.div
                id="password-requirements"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <ul
                  className="mt-2.5 grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2"
                  aria-live="polite"
                >
                  {PW_RULES.map((rule) => {
                    const met = rule.test(password);
                    return (
                      <li
                        key={rule.key}
                        className={[
                          "inline-flex items-center gap-1.5 text-[13px] transition-colors",
                          met ? "font-medium text-[#22C55E]" : "text-gray-400",
                        ].join(" ")}
                      >
                        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={met ? 3 : 2} />
                        {rule.label}
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          {errors.password && (
            <p className="mt-1.5 text-[13px] font-medium text-[#EF4444]">
              {errors.password.message}
            </p>
          )}
        </div>
      </div>

      {/* (c) Role picker */}
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-gray-900">
          I am signing up as
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ROLES.map(({ value, icon: Icon, title, desc }) => {
            const selected = role === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setValue("role", value, { shouldValidate: true })}
                aria-pressed={selected}
                className={[
                  "flex h-full flex-col gap-2 rounded-lg border p-4 text-left transition-colors",
                  selected
                    ? "border-[#2563EB] bg-blue-50"
                    : "border-gray-200 bg-white hover:border-gray-300",
                ].join(" ")}
              >
                <span
                  className={[
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                    selected ? "bg-[#2563EB] text-white" : "bg-gray-100 text-gray-400",
                  ].join(" ")}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0">
                  <span
                    className={[
                      "block text-sm font-semibold",
                      selected ? "text-[#2563EB]" : "text-gray-900",
                    ].join(" ")}
                  >
                    {title}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-gray-500">
                    {desc}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* (d) Primary CTA (with form-level messages directly above it) */}
      <div className="space-y-4">
        {submitError && (
          <p role="alert" aria-live="assertive" className="text-[13px] font-medium text-[#EF4444]">
            {submitError}
          </p>
        )}
        {notice && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/10 px-3.5 py-2.5 text-[13px] font-medium text-[#15803D]"
          >
            {notice}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-[18px] w-[18px] animate-spin" />
              Creating account…
            </>
          ) : (
            "Create Account"
          )}
        </button>
      </div>

      {/* (e) Alternative sign-in */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <span className="h-px flex-1 bg-gray-200" />
          <span className="text-[13px] text-gray-400">or sign up with</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>
        <button
          type="button"
          onClick={handleGoogle}
          disabled={oauthLoading}
          className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white text-[15px] font-semibold text-gray-900 transition-colors hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
        >
          {oauthLoading ? (
            <Loader2 className="h-[18px] w-[18px] animate-spin" />
          ) : (
            <GoogleIcon className="h-[18px] w-[18px]" />
          )}
          Continue with Google
        </button>
      </div>

      {/* (f) Footer link */}
      <p className="pb-8 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
