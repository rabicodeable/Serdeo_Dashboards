import { z } from "zod"

import { id, isoDate, money, note, optionalEmail, phone, text } from "./fields"
import { job } from "./job"
import { listOf } from "./list"
import { sources } from "./source"

export const customerViews = ["all", "new", "owing"] as const
export const customerSorts = ["name", "created", "jobs", "paid"] as const

export const customer = z.object({
  id,
  name: z.string(),
  phone: z.string(),
  email: z.string(),
  address: z.string(),
  notes: z.string(),
  source: z.enum(sources),
  /** Agreed to get marketing messages. */
  marketing: z.boolean(),
  created: isoDate,
  currency: z.string(),
  jobs: z.number().int(),
  paid: money,
  owed: money,
})

export const customerDetails = customer.extend({
  /** Newest first. */
  history: z.array(job),
})

export const customerList = listOf(customer)

export const customerInput = z.object({
  name: text(80),
  phone,
  email: optionalEmail,
  address: text(200),
  notes: note(),
  marketing: z.boolean(),
})

export type Customer = z.infer<typeof customer>
export type CustomerDetails = z.infer<typeof customerDetails>
