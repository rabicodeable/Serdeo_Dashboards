import { type TicketDetails } from "@serdeo/contracts/ticket"
import { randomUUID } from "node:crypto"

import { ago } from "./talk"

/* Questions to the Serdeo team. Invented. */

type Line = [
  from: "business" | "serdeo",
  author: string,
  text: string,
  minutes: number,
]

export const createTicket = (
  id: string,
  subject: string,
  topic: TicketDetails["topic"],
  status: TicketDetails["status"],
  business: TicketDetails["business"],
  lines: Line[],
): TicketDetails => ({
  id,
  number: `T-${id}`,
  subject,
  topic,
  status,
  business,
  updated: ago(lines.at(-1)?.[3] ?? 0),
  messages: lines.map(([from, author, text, minutes]) => ({
    id: randomUUID(),
    from,
    author,
    text,
    at: ago(minutes),
  })),
})

export function addReply(
  ticket: TicketDetails,
  from: "business" | "serdeo",
  author: string,
  text: string,
) {
  const at = ago(0)
  ticket.messages.push({ id: randomUUID(), from, author, text, at })
  ticket.status = from === "serdeo" ? "answered" : "open"
  ticket.updated = at
}

export const sampleTickets = (name: string): TicketDetails[] => {
  const business = { id: "1", name }
  return [
    createTicket(
      "204",
      "Can I change the invoice number?",
      "billing",
      "answered",
      business,
      [
        [
          "business",
          "Sam Carter",
          "Our old system ended at 2300. Can new invoices start at 2301?",
          1500,
        ],
        [
          "serdeo",
          "Alex Morgan",
          "Yes. Send us the number you want to start with and we set it up before your next invoice.",
          1300,
        ],
      ],
    ),
    createTicket(
      "198",
      "WhatsApp number shows the wrong name",
      "whatsapp",
      "closed",
      business,
      [
        [
          "business",
          "Sam Carter",
          "Customers see our old company name.",
          20_000,
        ],
        [
          "serdeo",
          "Alex Morgan",
          "Meta approved the new name today. It can take a few hours to show up.",
          18_000,
        ],
      ],
    ),
  ]
}
