import { z } from "zod"

import {
  id,
  isoDate,
  money,
  note,
  optionalDate,
  optionalEmail,
  phone,
  text,
} from "./fields"
import { listOf } from "./list"
import { sources } from "./source"

export const leadStatuses = [
  "new",
  "contacted",
  "quoted",
  "won",
  "lost",
] as const
export const leadViews = ["open", ...leadStatuses] as const
export const leadSorts = ["created", "name", "followUp", "value"] as const

export const lead = z.object({
  id,
  name: z.string(),
  phone: z.string(),
  email: z.string(),
  need: z.string(),
  source: z.enum(sources),
  status: z.enum(leadStatuses),
  value: money,
  currency: z.string(),
  created: isoDate,
  followUp: z.string(),
  lostReason: z.string(),
  customerId: z.string(),
})

export const leadList = listOf(lead)

export const leadInput = z
  .object({
    name: text(80),
    phone,
    email: optionalEmail,
    need: text(500),
    source: z.enum(sources),
    status: z.enum(leadStatuses),
    value: z
      .number()
      .int()
      .refine((value) => value >= 0, { params: { message: "amount" } }),
    followUp: optionalDate,
    lostReason: note(200),
  })
  .refine(({ status, lostReason }) => status !== "lost" || lostReason, {
    path: ["lostReason"],
    params: { message: "required" },
  })

export const convertedLead = z.object({ customerId: id })

export type Lead = z.infer<typeof lead>
