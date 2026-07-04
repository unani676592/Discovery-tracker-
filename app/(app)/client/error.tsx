"use client";

import { ErrorState } from "@/components/ErrorState";

export default function ClientError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      title="Couldn't load your documents"
      message={error.message || "Something went wrong while loading your checklist."}
      reset={reset}
    />
  );
}
