"use client"

import { ErrorState } from "@/components/shared/error-state"

export default function WorkspaceError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErrorState headingLevel="h1" onRetry={reset} />
}
