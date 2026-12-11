import { z } from "zod"

import { id, localized, money, note, text } from "./fields"
import { listOf } from "./list"

export const skills = ["plumbing", "hvac", "electrical", "cleaning"] as const
export const priceTypes = ["fixed", "from", "hourly", "quote"] as const

export const serviceViews = ["active", "archived"] as const
export const serviceSorts = ["name", "duration", "price"] as const

export const serviceRecord = z.object({
  id,
  name: localized,
  skill: z.enum(skills),
  priceType: z.enum(priceTypes),
  price: money,
  currency: z.string(),
  duration: z.number().int(),
  buffer: z.number().int(),
  online: z.boolean(),
  active: z.boolean(),
})

export const serviceList = listOf(serviceRecord)

export const serviceInput = z
  .object({
    /** Without an Arabic name, customers see the English one. */
    name: z.object({ en: text(80), ar: note(80) }),
    skill: z.enum(skills),
    priceType: z.enum(priceTypes),
    price: z.number().int(),
    duration: z.number().int().min(15).max(720),
    buffer: z.number().int().min(0).max(180),
    online: z.boolean(),
  })
  .refine(({ priceType, price }) => priceType === "quote" || price > 0, {
    path: ["price"],
    params: { message: "aboveZero" },
  })

export type ServiceRecord = z.infer<typeof serviceRecord>
