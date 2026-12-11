import { z } from "zod"

import { isoDate, money } from "./fields"
import { job } from "./job"
import { checklist } from "./setup"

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
  /** Open leads whose follow-up day has come. */
  followUps: z.number().int(),
  today: z.array(job),
  /** The home page hides it once every item is done. */
  checklist,
})

export type Dashboard = z.infer<typeof dashboard>
