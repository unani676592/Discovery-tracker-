"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthField } from "./AuthField";
import { GoogleIcon } from "./GoogleIcon";

// The Supabase browser client (pulls in @supabase/ssr + supabase-js) is only
// needed when the user actually submits — lazy-import it so it stays out of the
// initial /login bundle.
async function getSupabase() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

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

    const supabase = await getSupabase();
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
        {/* Email */}
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-900">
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
          {errors.email && (
            <p id="email-error" className="mt-1.5 text-[13px] font-medium text-[#EF4444]">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-gray-900">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-[13px] font-semibold text-[#2563EB] underline-offset-4 transition-colors hover:underline"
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
                className="rounded-md p-1 text-gray-400 transition-colors hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
              >
                {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
              </button>
            }
          />
          {errors.password && (
            <p id="password-error" className="mt-1.5 text-[13px] font-medium text-[#EF4444]">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Remember me */}
        <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-gray-600">
          <input
            type="checkbox"
            {...register("remember")}
            className="h-[18px] w-[18px] cursor-pointer rounded border-gray-200 text-[#2563EB] accent-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
          />
          Remember me
        </label>
      </div>

      {/* (d) Primary CTA (with form-level error directly above it) */}
      <div className="space-y-4">
        {submitError && (
          <p role="alert" aria-live="assertive" className="text-[13px] font-medium text-[#EF4444]">
            {submitError}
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
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </div>

      {/* (e) Alternative sign-in */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <span className="h-px flex-1 bg-gray-200" />
          <span className="text-[13px] text-gray-400">or continue with</span>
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
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-[#2563EB] hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  );
}
