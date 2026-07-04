"use client";

import { ErrorState } from "@/components/ErrorState";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      title="Couldn't load the dashboard"
      message={error.message || "Something went wrong while loading document requests."}
      reset={reset}
    />
  );
}
