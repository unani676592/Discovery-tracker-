import type { Metadata } from "next";
import { SignupScreen } from "@/components/auth/SignupScreen";

export const metadata: Metadata = {
  title: "Sign up — Discovery Tracker",
  description:
    "Create your Discovery Tracker account and start collecting, organizing, and managing discovery documents with AI-powered guidance. Free trial, no credit card required.",
};

export default function SignupPage() {
  return <SignupScreen />;
}
