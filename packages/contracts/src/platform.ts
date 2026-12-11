import { z } from "zod"

import { id, isoDate, localized, money } from "./fields"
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
  events: z.array(
    z.object({
      id,
      type: z.enum(["joined", "subscribed", "suspended", "reactivated"]),
      by: z.string(),
      at: z.iso.datetime(),
      reason: z.string().optional(),
    }),
  ),
})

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
export type BusinessStatus = Business["status"]
export type PlatformOverview = z.infer<typeof platformOverview>
