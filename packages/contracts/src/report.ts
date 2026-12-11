import { z } from "zod"

import { paymentMethods } from "./billing"
import { id, isoDate, localized, money } from "./fields"
import { sources } from "./source"

/** Days up to today. */
export const reportRanges = ["7", "30", "90"] as const

const count = z.number().int()

export const report = z.object({
  currency: z.string(),
  days: z.array(z.object({ date: isoDate, income: money, bookings: count })),
  /** The same number of days before. */
  before: z.object({ income: money, bookings: count }),
  completed: count,
  cancelled: count,
  averageJob: money,
  unpaid: z.object({ count, amount: money }),
  methods: z.array(z.object({ id: z.enum(paymentMethods), value: money })),
  services: z.array(z.object({ id, name: localized, value: money })),
  /** Empty when the plan does not include it. */
  advanced: z
    .object({
      leads: count,
      quotes: count,
      approved: count,
      sources: z.array(z.object({ id: z.enum(sources), value: count })),
      team: z.array(
        z.object({
          id,
          name: z.string(),
          jobs: count,
          completed: count,
          /** Minutes in the calendar. */
          booked: count,
          value: money,
        }),
      ),
      newCustomers: count,
      activeCustomers: count,
      returningCustomers: count,
      topCustomers: z.array(z.object({ id, name: z.string(), value: money })),
    })
    .nullable(),
})

export type Report = z.infer<typeof report>
