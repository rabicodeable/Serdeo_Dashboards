import { z } from "zod"

import { isoDate, money } from "./fields"
import { job } from "./job"

export const dashboard = z.object({
  currency: z.string(),
  /** Income of each day, oldest first. */
  income: z.array(z.object({ date: isoDate, amount: money })),
  incomeBefore: money,
  jobsThisMonth: z.number().int(),
  jobsMonthBefore: z.number().int(),
  unpaid: z.object({ count: z.number().int(), amount: money }),
  toCheck: z.number().int(),
  toConfirm: z.number().int(),
  today: z.array(job),
})

export type Dashboard = z.infer<typeof dashboard>
