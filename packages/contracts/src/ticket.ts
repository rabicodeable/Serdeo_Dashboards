import { z } from "zod"

import { id, text } from "./fields"
import { listOf } from "./list"

/** Questions of a business to the Serdeo team. Both dashboards use this. */

export const ticketTopics = [
  "billing",
  "bookings",
  "whatsapp",
  "assistant",
  "other",
] as const
/** "open" waits for Serdeo, "answered" waits for the business. */
export const ticketStatuses = ["open", "answered", "closed"] as const
export const ticketViews = ["all", ...ticketStatuses] as const
export const ticketSorts = ["updated", "subject"] as const

export const ticket = z.object({
  id,
  number: z.string(),
  subject: z.string(),
  topic: z.enum(ticketTopics),
  status: z.enum(ticketStatuses),
  business: z.object({ id, name: z.string() }),
  updated: z.iso.datetime(),
})

export const ticketList = listOf(ticket)

export const ticketDetails = ticket.extend({
  messages: z.array(
    z.object({
      id,
      from: z.enum(["business", "serdeo"]),
      author: z.string(),
      text: z.string(),
      at: z.iso.datetime(),
    }),
  ),
})

export const ticketInput = z.object({
  subject: text(120),
  topic: z.enum(ticketTopics),
  text: text(3000),
})

export const ticketReply = z.object({ text: text(3000) })

export type Ticket = z.infer<typeof ticket>
export type TicketDetails = z.infer<typeof ticketDetails>
