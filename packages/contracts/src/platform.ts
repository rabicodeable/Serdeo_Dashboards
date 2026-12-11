import { z } from "zod"

import { code, id, isoDate, localized, money, text } from "./fields"
import { listOf } from "./list"

export const plans = ["starter", "business", "pro"] as const

export const businessStatuses = [
  "active",
  "trial",
  "past-due",
  "ended",
  "suspended",
  "cancelled",
] as const

export const businessViews = ["all", "paying", "trial", "attention"] as const
export const businessSorts = ["joined", "name", "monthly"] as const

export const businessEvents = [
  "joined",
  "subscribed",
  "suspended",
  "reactivated",
  "plan-changed",
  "trial-extended",
  "credits-granted",
  "viewed",
] as const

export const business = z.object({
  id,
  name: localized,
  owner: z.string(),
  country: z.string().length(2),
  city: z.string(),
  plan: z.enum(plans),
  status: z.enum(businessStatuses),
  joined: isoDate,
  price: money,
  currency: z.string(),
  /** What it brings in each month, in US cents, to compare countries. */
  monthly: money,
})

export const businessDetails = business.extend({
  email: z.string(),
  phone: z.string(),
  trialEnds: isoDate.nullable(),
  whatsapp: z.enum(["connected", "error", "none"]),
  assistant: z.object({ used: z.number().int(), limit: z.number().int() }),
  jobs: z.number().int(),
  customers: z.number().int(),
  /** Only for Serdeo staff. */
  notes: z.array(
    z.object({
      id,
      author: z.string(),
      text: z.string(),
      at: z.iso.datetime(),
    }),
  ),
  events: z.array(
    z.object({
      id,
      type: z.enum(businessEvents),
      by: z.string(),
      at: z.iso.datetime(),
      reason: z.string().optional(),
    }),
  ),
})

const reason = text(300)

/** What Serdeo staff can change. Each one asks for a reason and is kept in the history. */
export const businessForms = {
  plan: z.object({ plan: z.enum(plans), reason }),
  trial: z.object({ days: z.number().int().min(1).max(60), reason }),
  credits: z.object({ credits: z.number().int().min(1).max(100_000), reason }),
}

export const businessNoteInput = z.object({ text: text(1000) })
export const viewAsInput = z.object({ reason, code })

export const businessList = listOf(business)

export const platformOverview = z.object({
  /** Monthly income in US cents at the end of each month, oldest first. */
  monthly: z.array(z.object({ month: isoDate, amount: money })),
  paying: z.number().int(),
  payingBefore: z.number().int(),
  trials: z.number().int(),
  trialsEndingSoon: z.number().int(),
  pastDue: z.object({ count: z.number().int(), amount: money }),
  plans: z.array(
    z.object({ plan: z.enum(plans), count: z.number().int(), amount: money }),
  ),
  newest: z.array(business),
})

export type Business = z.infer<typeof business>
export type BusinessDetails = z.infer<typeof businessDetails>
export type BusinessForm = keyof typeof businessForms
export type BusinessStatus = Business["status"]
export type PlatformOverview = z.infer<typeof platformOverview>
