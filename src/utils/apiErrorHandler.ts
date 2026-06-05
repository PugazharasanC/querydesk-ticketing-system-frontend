/**
 * Extracts a clean, user-facing error message from any API error shape.
 * Handles RTK Query errors, fetch errors, and Spring Boot error responses.
 */
export function getErrorMessage(
  err: unknown,
  fallback = "Something went wrong",
): string {
  if (!err) return fallback;

  // RTK Query error
  const rtkErr = err as any;
  if (rtkErr?.data?.message) return rtkErr.data.message;
  if (rtkErr?.data?.error) return rtkErr.data.error;

  // Standard Error
  if (err instanceof Error) return err.message;

  // String
  if (typeof err === "string") return err;

  return fallback;
}

/**
 * Returns the HTTP status from an RTK Query error.
 */
export function getErrorStatus(err: unknown): number | null {
  const rtkErr = err as any;
  return rtkErr?.status ?? rtkErr?.data?.status ?? null;
}

/**
 * Check if error is EMAIL_NOT_VERIFIED
 */
export function isEmailNotVerified(err: unknown): boolean {
  const message = getErrorMessage(err, "");
  return message.startsWith("EMAIL_NOT_VERIFIED:");
}

/**
 * Extract the readable part after EMAIL_NOT_VERIFIED: prefix
 */
export function parseEmailNotVerifiedMessage(err: unknown): string {
  const message = getErrorMessage(err, "");
  if (message.startsWith("EMAIL_NOT_VERIFIED:")) {
    return message.replace("EMAIL_NOT_VERIFIED:", "").trim();
  }
  return message;
}
