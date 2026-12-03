// SERVER-ONLY helper for errors.
//
// Database errors can contain the SQL statement and personal details. They must stay in the
// server log and never travel to the browser. This helper logs only a short, safe reason and
// returns a plain error with a message that is fine to show on screen.

export function safeServerError(context: string, error: unknown, publicMessage: string): Error {
  const reason =
    error instanceof Error
      ? error.cause instanceof Error
        ? error.cause.message
        : error.name
      : "unknown error";

  console.error(`${context}:`, reason);

  return new Error(publicMessage);
}
