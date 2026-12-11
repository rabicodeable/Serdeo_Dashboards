import { z } from "zod"

import { id, text } from "./fields"

export const channels = ["whatsapp", "website"] as const
/** Who answers: the assistant, the team, or nobody any more. "needs" waits for a person. */
export const chatModes = ["assistant", "needs", "team", "closed"] as const
export const chatViews = ["open", "needs", "closed"] as const
/** Ready texts that Meta has checked. The only ones allowed after 24 hours of silence. */
export const templates = ["reminder", "invoice", "followUp"] as const
/** Things that happened in a chat. The app has a sentence for each one. */
export const chatEvents = [
  "taken-over",
  "handed-back",
  "closed",
  "reopened",
  "marketing-stopped",
] as const

const moment = z.iso.datetime()

export const chat = z.object({
  id,
  name: z.string(),
  channel: z.enum(channels),
  mode: z.enum(chatModes),
  unread: z.number().int(),
  last: z.object({ text: z.string(), at: moment }),
})

export const chatList = z.object({
  items: z.array(chat),
  counts: z.record(z.enum(chatViews), z.number().int()),
})

export const message = z.discriminatedUnion("from", [
  z.object({
    id,
    from: z.enum(["customer", "assistant", "team", "note"]),
    text: z.string(),
    at: moment,
  }),
  z.object({ id, from: z.literal("event"), event: z.enum(chatEvents) }),
])

export const chatDetails = chat.extend({
  phone: z.string(),
  customerId: z.string(),
  /** Why the assistant stopped and asked for a person. */
  reason: z.enum(["", "discount", "person", "credits"]),
  /** What the team can send now. */
  reply: z.enum(["free", "template", "gone", "disconnected"]),
  messages: z.array(message),
})

export const messageInput = z.object({ text: text(2000), note: z.boolean() })
export const templateInput = z.object({ template: z.enum(templates) })
export const chatModeInput = z.object({
  mode: z.enum(["assistant", "team", "closed"]),
})

export type Chat = z.infer<typeof chat>
export type ChatDetails = z.infer<typeof chatDetails>
export type Message = z.infer<typeof message>
