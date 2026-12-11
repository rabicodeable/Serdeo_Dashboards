import { z } from "zod"

import { id, money } from "./fields"

/**
 * What happened. The app writes the sentence in the user's language and builds the link
 * from the kind and the record, so the API never sends text or addresses.
 */
export const notificationKinds = [
  "booking",
  "job-done",
  "quote-approved",
  "payment",
  "payment-failed",
  "message",
  "lead",
  "review",
  "business-joined",
  "ticket",
  "billing-failed",
] as const

export const notification = z.object({
  id,
  kind: z.enum(notificationKinds),
  /** The record it is about: a job, an invoice, a chat, a business. */
  ref: z.string(),
  /** A name or a number to put in the sentence. */
  subject: z.string(),
  amount: z.object({ value: money, currency: z.string() }).optional(),
  at: z.iso.datetime(),
  read: z.boolean(),
})

export const notifications = z.object({
  /** Newest first, at most 50. */
  items: z.array(notification),
  unread: z.number().int(),
  /** Numbers next to menu entries. */
  counts: z.object({ inbox: z.number().int(), leads: z.number().int() }),
})

/** Without IDs, everything is marked as read. */
export const readInput = z.object({ ids: z.array(id).max(100).optional() })

export type Notification = z.infer<typeof notification>
export type NotificationKind = (typeof notificationKinds)[number]
export type Notifications = z.infer<typeof notifications>
