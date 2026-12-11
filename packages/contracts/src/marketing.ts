import { z } from "zod"

import {
  id,
  isoDate,
  localized,
  money,
  note,
  optionalDate,
  text,
} from "./fields"
import { listOf } from "./list"

export const campaignChannels = ["email", "whatsapp"] as const
export const audiences = ["all", "quiet", "plumbing", "hvac"] as const
export const campaignStatuses = [
  "draft",
  "scheduled",
  "sent",
  "cancelled",
] as const
export const campaignViews = ["all", "draft", "scheduled", "sent"] as const
export const campaignSorts = ["date", "name"] as const
export const sendTimes = ["now", "later", "draft"] as const

export const campaign = z.object({
  id,
  name: z.string(),
  channel: z.enum(campaignChannels),
  audience: z.enum(audiences),
  status: z.enum(campaignStatuses),
  date: isoDate,
  message: localized,
  promoCode: z.string(),
  currency: z.string(),
  results: z
    .object({
      sent: z.number().int(),
      opened: z.number().int(),
      bookings: z.number().int(),
      income: money,
      /** People who do not want marketing any more. */
      left: z.number().int(),
    })
    .nullable(),
})

export const campaignList = listOf(campaign)

export const campaignInput = z
  .object({
    name: text(80),
    channel: z.enum(campaignChannels),
    audience: z.enum(audiences),
    /** Without Arabic, everyone gets the English text. */
    message: z.object({ en: text(1000), ar: note(1000) }),
    promoCode: note(20),
    when: z.enum(sendTimes),
    date: optionalDate,
  })
  .refine(({ when, date }) => when !== "later" || date, {
    path: ["date"],
    params: { message: "required" },
  })

/** Only people who agreed to marketing get it. */
export const audienceSize = z.object({
  reached: z.number().int(),
  leftOut: z.number().int(),
})

export const promoTypes = ["percent", "amount"] as const
export const promoViews = ["active", "ended"] as const
export const promoSorts = ["code", "until", "uses"] as const

export const promoCode = z.object({
  id,
  code: z.string(),
  type: z.enum(promoTypes),
  /** Hundredths of a percent, or money. */
  value: z.number().int(),
  currency: z.string(),
  from: isoDate,
  until: isoDate,
  /** Zero means no limit. */
  maxUses: z.number().int(),
  uses: z.number().int(),
  active: z.boolean(),
})

export const promoCodeList = listOf(promoCode)

export const promoCodeInput = z
  .object({
    code: text(20)
      .toUpperCase()
      .refine((code) => /^[A-Z0-9]{3,20}$/.test(code), {
        params: { message: "promoCode" },
      }),
    type: z.enum(promoTypes),
    value: z.number().int(),
    from: isoDate,
    until: isoDate,
    maxUses: z.number().int().min(0).max(100_000),
  })
  .refine(({ value }) => value > 0, {
    path: ["value"],
    params: { message: "aboveZero" },
  })
  .refine(({ type, value }) => type !== "percent" || value <= 10_000, {
    path: ["value"],
    params: { message: "percent" },
  })
  .refine(({ from, until }) => until >= from, {
    path: ["until"],
    params: { message: "endBeforeStart" },
  })

export const reviewForm = z.object({
  on: z.boolean(),
  /** Hours after the job is paid. */
  hours: z.number().int().min(1).max(168),
  link: text(300).refine((link) => /^https:\/\/[^\s/]+\.[^\s]+$/.test(link), {
    params: { message: "link" },
  }),
})

export const reviews = z.object({
  form: reviewForm,
  /** The last 30 days. */
  sent: z.number().int(),
  opened: z.number().int(),
})

export type Campaign = z.infer<typeof campaign>
export type PromoCode = z.infer<typeof promoCode>
export type Reviews = z.infer<typeof reviews>
