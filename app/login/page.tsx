import type { Metadata } from "next";
import { LoginScreen } from "@/components/auth/LoginScreen";

export const metadata: Metadata = {
  title: "Log in — Discovery Tracker",
  description:
    "Sign in to your Discovery Tracker account to collect, organize, and manage discovery documents with AI-powered guidance.",
};

export default function LoginPage() {
  return <LoginScreen />;
}
