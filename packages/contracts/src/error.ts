import { z } from "zod"

export const errorCodes = [
  "amount-too-high",
  "code-wrong",
  "conflict",
  "email-taken",
  "expired",
  "forbidden",
  "has-payments",
  "invalid",
  "invalid-credentials",
  "not-found",
  "offline",
  "phone-taken",
  "read-only",
  "server",
  "time-taken",
  "too-many-attempts",
  "unauthenticated",
] as const

export type ErrorCode = (typeof errorCodes)[number]

/** The body of every failed request. The app has a message for each code. */
export const problem = z.object({ code: z.enum(errorCodes) })
