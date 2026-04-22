"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-medium text-neutral-900">Something went wrong</p>
      <p className="text-xs text-neutral-400 max-w-xs">
        {error.message || "An unexpected error occurred. Please try again."}
      </p>
      <Button size="sm" onClick={reset}>Try again</Button>
    </div>
  );
}
