import { z } from "zod"

import { id, isoDate, localized, money, note } from "./fields"
import { listOf } from "./list"
import { plans } from "./platform"

/** The daily work of Serdeo staff: failed payments, use, connections, new interest, health. */

export const issueStates = ["past-due", "ending", "cancelled"] as const
export const issueReasons = [
  "card-expired",
  "no-money",
  "declined",
  "price",
  "not-used",
  "missing-feature",
  "closed",
] as const
export const issueSorts = ["date", "monthly", "name"] as const

/** A subscription that brings in less, or soon will. */
export const subscriptionIssue = z.object({
  /** Of the business. */
  id,
  name: localized,
  country: z.string().length(2),
  plan: z.enum(plans),
  /** In US cents. */
  monthly: money,
  state: z.enum(issueStates),
  reason: z.enum(issueReasons),
  date: isoDate,
})

export const subscriptionIssues = listOf(subscriptionIssue)

/** Rates are in hundredths of a percent. */
export const subscriptionFigures = z.object({
  paying: z.number().int(),
  pastDue: z.object({ count: z.number().int(), amount: money }),
  churn: z.number().int(),
  conversion: z.number().int(),
})

export const usageViews = ["all", "unusual", "near"] as const
export const usageSorts = [
  "cost",
  "assistant",
  "messages",
  "storage",
  "name",
] as const

export const businessUsage = z.object({
  id,
  name: localized,
  plan: z.enum(plans),
  assistant: z.number().int(),
  assistantLimit: z.number().int(),
  messages: z.number().int(),
  emails: z.number().int(),
  /** In megabytes. */
  storage: z.number().int(),
  /** What it costs Serdeo, in US cents. */
  cost: money,
  /** How many times more than the average of the last 7 days, when that is unusual. */
  spike: z.number().nullable(),
})

export const businessUsageList = listOf(businessUsage)

export const usageFigures = z.object({
  assistant: z.number().int(),
  messages: z.number().int(),
  emails: z.number().int(),
  cost: money,
})

export const providers = ["whatsapp", "stripe", "tap", "email"] as const

export const integrations = z.object({
  providers: z.array(
    z.object({
      id: z.enum(providers),
      connected: z.number().int(),
      problems: z.number().int(),
      last: z.iso.datetime(),
    }),
  ),
  /** Messages from providers that could not be handled. */
  failed: z.array(
    z.object({
      id,
      provider: z.enum(providers),
      event: z.string(),
      business: z.object({ id, name: localized }),
      tries: z.number().int(),
      error: z.enum(["timeout", "token", "signature"]),
      at: z.iso.datetime(),
    }),
  ),
})

export const requestKinds = ["demo", "contact"] as const
export const requestStatuses = [
  "new",
  "contacted",
  "booked",
  "won",
  "lost",
] as const
export const requestViews = ["open", "won", "lost"] as const
export const requestSorts = ["created", "name"] as const

/** Someone who asked for a demo or wrote to Serdeo on the website. */
export const request = z.object({
  id,
  name: z.string(),
  company: z.string(),
  email: z.string(),
  country: z.string().length(2),
  kind: z.enum(requestKinds),
  status: z.enum(requestStatuses),
  message: z.string(),
  notes: z.string(),
  created: isoDate,
})

export const requestList = listOf(request)
export const requestInput = z.object({
  status: z.enum(requestStatuses),
  notes: note(1000),
})

/** The last 30 days. */
export const funnel = z.object({
  visits: z.number().int(),
  signUps: z.number().int(),
  paying: z.number().int(),
})

export const healthParts = [
  "app",
  "api",
  "database",
  "queue",
  "whatsapp",
  "payments",
  "assistant",
] as const

export const health = z.object({
  parts: z.array(
    z.object({
      id: z.enum(healthParts),
      status: z.enum(["ok", "slow", "down"]),
      /** The last 30 days, in hundredths of a percent. */
      uptime: z.number().int(),
      /** In milliseconds. */
      response: z.number().int(),
    }),
  ),
  days: z.array(z.object({ date: isoDate, errors: z.number().int() })),
  queue: z.number().int(),
  backup: z.iso.datetime(),
  version: z.string(),
})

export type SubscriptionIssue = z.infer<typeof subscriptionIssue>
export type BusinessUsage = z.infer<typeof businessUsage>
export type Integrations = z.infer<typeof integrations>
export type Request = z.infer<typeof request>
export type Health = z.infer<typeof health>
