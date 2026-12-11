import { features } from "@serdeo/access/features"
import { z } from "zod"

import { id, isoDate, text } from "./fields"
import { listOf } from "./list"
import { plans } from "./platform"

/** What Serdeo asks for, and what each plan includes. Only Serdeo staff see this. */

const price = z
  .number()
  .int()
  .refine((value) => value > 0, { params: { message: "aboveZero" } })

const terms = {
  starter: price,
  business: price,
  pro: price,
  /** Whole percent off when a business pays for a year. */
  yearlyDiscount: z.number().int().min(0).max(60),
  trialDays: z.number().int().min(0).max(90),
  /** Goes up with each change, so two people cannot overwrite each other. */
  version: z.number().int(),
}

export const countryPrice = z.object({
  ...terms,
  /** The country code. */
  id,
  currency: z.string().length(3),
  /** "failed": the payment provider did not accept the new price. The old one stays in use. */
  sync: z.enum(["live", "failed"]),
})

export const countryPrices = z.array(countryPrice)

export const priceInput = z.object({ ...terms, reason: text(300) })

const limits = {
  assistant: z.number().int().min(0).max(100_000),
  campaigns: z.number().int().min(0).max(1000),
  storage: z.number().int().min(1).max(1000),
  features: z.array(z.enum(features)),
}

export const planLimits = z.object({ ...limits, id: z.enum(plans) })
export const planLimitsList = z.array(planLimits)
export const planLimitsInput = z.object(limits)

export const couponViews = ["usable", "ended"] as const
export const couponSorts = ["until", "code", "uses"] as const

const couponFields = {
  percent: z.number().int().min(1).max(100),
  /** How long a business keeps the discount. */
  months: z.number().int().min(1).max(36),
  /** 0 is no limit. */
  maxUses: z.number().int().min(0).max(100_000),
  until: isoDate,
}

export const coupon = z.object({
  ...couponFields,
  id,
  code: z.string(),
  uses: z.number().int(),
  active: z.boolean(),
})

export const couponList = listOf(coupon)

export const couponInput = z.object({
  ...couponFields,
  code: text(20)
    .toUpperCase()
    .refine((code) => /^[A-Z0-9]{3,20}$/.test(code), {
      params: { message: "promoCode" },
    }),
})

export type CountryPrice = z.infer<typeof countryPrice>
export type PlanLimits = z.infer<typeof planLimits>
export type Coupon = z.infer<typeof coupon>
