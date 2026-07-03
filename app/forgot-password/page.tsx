import type { Metadata } from "next";
import { ForgotPasswordScreen } from "@/components/auth/ForgotPasswordScreen";

export const metadata: Metadata = {
  title: "Reset password — Discovery Tracker",
  description:
    "Reset your Discovery Tracker password. Enter your email and we'll send you a secure link to set a new one.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />;
}
