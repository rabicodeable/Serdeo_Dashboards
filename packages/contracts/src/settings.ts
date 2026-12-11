import { z } from "zod"

import { email, id, isoDate, money, newPassword, phone, text } from "./fields"
import { weekHours } from "./team"

export const profileSettings = z.object({
  name: text(80),
  phone,
  email,
  address: text(200),
  taxNumber: text(40),
})

export const hoursSettings = z.object({
  hours: weekHours,
  holidays: z.array(isoDate).max(60),
})

export const bookingSettings = z.object({
  autoConfirm: z.boolean(),
  noticeHours: z.number().int().min(0).max(168),
  daysAhead: z.number().int().min(1).max(365),
  cancelHours: z.number().int().min(0).max(168),
})

export const documentSettings = z.object({
  /** In hundredths of a percent: 8.25% is 825. */
  taxRate: z
    .number()
    .int()
    .refine((rate) => rate >= 0 && rate <= 10_000, {
      params: { message: "percent" },
    }),
  quoteDays: z.number().int().min(1).max(365),
  invoiceDays: z.number().int().min(0).max(365),
})

/** The parts that are a form. Each one is saved by itself. */
export const settingsForms = {
  profile: profileSettings,
  hours: hoursSettings,
  booking: bookingSettings,
  documents: documentSettings,
}

export const connectionNames = ["card", "whatsapp"] as const
export const planIds = ["starter", "business", "pro"] as const
export const usageIds = ["aiCredits", "messages", "campaigns"] as const

export const settings = z.object({
  ...settingsForms,
  connections: z.object({ card: z.boolean(), whatsapp: z.boolean() }),
  plan: z.object({
    current: z.enum(planIds),
    renews: isoDate,
    currency: z.string(),
    prices: z.object({ starter: money, business: money, pro: money }),
    usage: z.array(
      z.object({
        id: z.enum(usageIds),
        used: z.number().int(),
        limit: z.number().int(),
      }),
    ),
  }),
  devices: z.array(
    z.object({
      id,
      name: z.string(),
      place: z.string(),
      at: z.iso.datetime(),
      current: z.boolean(),
    }),
  ),
})

export const connectionInput = z.object({ connected: z.boolean() })
export const planInput = z.object({ plan: z.enum(planIds) })
export const passwordInput = z.object({
  current: z.string().min(1),
  password: newPassword,
})

export type Settings = z.infer<typeof settings>
export type SettingsForm = keyof typeof settingsForms
