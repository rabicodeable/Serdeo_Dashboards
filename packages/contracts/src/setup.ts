import { z } from "zod"

import { localized, note, text } from "./fields"
import { priceTypes } from "./service"
import { weekHours } from "./team"

/** The countries Serdeo sells in. The country sets the currency. */
export const markets = {
  US: "USD",
  CA: "CAD",
  GB: "GBP",
  AU: "AUD",
  SA: "SAR",
  AE: "AED",
  KW: "KWD",
  QA: "QAR",
  BH: "BHD",
  OM: "OMR",
} as const

export const marketIds = Object.keys(markets) as (keyof typeof markets)[]

export const trades = [
  "plumbing",
  "hvac",
  "electrical",
  "cleaning",
  "pest",
  "landscaping",
  "handyman",
  "painting",
  "appliance",
  "pool",
  "other",
] as const

/** The wizard after sign-up, in order. Each step is saved by itself and can be skipped. */
export const setupSteps = ["business", "services", "hours", "areas"] as const

export const businessStep = z.object({
  name: text(80),
  trades: z.array(z.enum(trades)).min(1).max(5),
  country: z.enum(marketIds),
  city: text(80),
})

export const serviceDraft = z
  .object({
    /** The template the service came from, so its other language follows. Empty for a new one. */
    template: z.string().max(40),
    /** In the owner's language. */
    name: text(80),
    duration: z.number().int().min(15).max(720),
    priceType: z.enum(priceTypes),
    price: z.number().int().min(0),
  })
  .refine(({ priceType, price }) => priceType === "quote" || price > 0, {
    path: ["price"],
    params: { message: "aboveZero" },
  })

export const servicesStep = z.object({
  services: z.array(serviceDraft).min(1).max(30),
})

export const hoursStep = z.object({
  hours: weekHours.refine((days) => days.some(({ open }) => open), {
    params: { message: "openDay" },
  }),
})

/** Postcodes or areas, separated by commas or new lines. */
export const areasStep = z.object({ areas: note(2000) })

export const setupForms = {
  business: businessStep,
  services: servicesStep,
  hours: hoursStep,
  areas: areasStep,
}

export const serviceTemplate = z.object({
  id: z.string(),
  trade: z.enum(trades),
  name: localized,
  duration: z.number().int(),
  priceType: z.enum(priceTypes),
})

export const setup = z.object({
  /** The first step not saved yet, or "done". */
  next: z.enum([...setupSteps, "done"]),
  business: z.object({
    name: z.string(),
    trades: z.array(z.enum(trades)),
    country: z.enum(marketIds),
    city: z.string(),
  }),
  currency: z.string(),
  services: z.array(serviceDraft),
  hours: weekHours,
  areas: z.string(),
  templates: z.array(serviceTemplate),
})

/** What the home page asks a new owner to do, until all of it is done. */
export const checklistItems = [
  "business",
  "services",
  "hours",
  "customers",
  "team",
  "payments",
  "whatsapp",
] as const

export const checklist = z.array(
  z.object({ id: z.enum(checklistItems), done: z.boolean() }),
)

export type Setup = z.infer<typeof setup>
export type SetupStep = (typeof setupSteps)[number]
export type ServiceTemplate = z.infer<typeof serviceTemplate>
