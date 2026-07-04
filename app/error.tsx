"use client";

import { ErrorState } from "@/components/ErrorState";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-6">
      <div className="w-full max-w-lg">
        <ErrorState message={error.message || "An unexpected error occurred."} reset={reset} />
      </div>
    </div>
  );
}
