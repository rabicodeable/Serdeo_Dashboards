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
/** "due" is every open lead whose follow-up day has come. */
export const leadViews = ["open", "due", ...leadStatuses] as const
/** Columns of the board. Won and lost are kept to the newest, the rest are all shown. */
export const leadLayouts = ["board", "list"] as const
/** Suggested reasons. "other" asks for the reason in words, which is saved as written. */
export const lostReasons = [
  "price",
  "timing",
  "competitor",
  "noReply",
  "area",
  "other",
] as const
/** Converting links the lead to a customer, found by phone or made new. */
export const convertTargets = ["customer", "quote", "job"] as const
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
  /** What to do on the follow-up day, such as "Call about the price". */
  followUpNote: z.string(),
  lostReason: z.string(),
  customerId: z.string(),
})

export const leadList = listOf(lead)

const needsReason = ({
  status,
  lostReason,
}: {
  status: string
  lostReason: string
}) => status !== "lost" || lostReason.length > 0
const reasonIssue = {
  path: ["lostReason"],
  params: { message: "required" },
}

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
    followUpNote: note(200),
    lostReason: note(200),
  })
  .refine(needsReason, reasonIssue)

/** Moving a card on the board. Lost needs a reason. */
export const leadMove = z
  .object({ status: z.enum(leadStatuses), lostReason: note(200) })
  .refine(needsReason, reasonIssue)

export const leadBoard = z.array(
  z.object({
    status: z.enum(leadStatuses),
    /** All the leads in the column, even when only the newest are sent. */
    total: z.number().int(),
    value: money,
    items: z.array(lead),
  }),
)

export const convertInput = z.object({ to: z.enum(convertTargets) })
export const convertedLead = z.object({ customerId: id })

export type Lead = z.infer<typeof lead>
export type LeadStatus = Lead["status"]
export type LeadBoard = z.infer<typeof leadBoard>
