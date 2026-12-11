import {
  ticketInput,
  ticketReply,
  type TicketDetails,
} from "@serdeo/contracts/ticket"
import { Hono, type Context } from "hono"

import { addReply, createTicket } from "../data/tickets"
import { allow, body, Problem, type Env } from "../http"
import { answerList } from "../list"

export const listTickets = (c: Context, tickets: TicketDetails[]) =>
  answerList(c, tickets, {
    views: {
      all: () => true,
      open: ({ status }) => status === "open",
      answered: ({ status }) => status === "answered",
      closed: ({ status }) => status === "closed",
    },
    search: ({ subject, number, business }) => [subject, number, business.name],
    sorts: {
      updated: ({ updated }) => updated,
      subject: ({ subject }) => subject,
    },
    filters: { topic: ({ topic }) => topic },
  })

export const findTicket = (c: Context, tickets: TicketDetails[]) => {
  const ticket = tickets.find(({ id }) => id === c.req.param("id"))
  if (!ticket) throw new Problem("not-found")
  return ticket
}

const ticketsOf = (c: Context<Env>) => c.get("session").workspace.tickets

/** Questions of a business to the Serdeo team. They work in a read-only account too. */
export const supportRoutes = new Hono<Env>()
  .get("/tickets", allow("support.view"), (c) => listTickets(c, ticketsOf(c)))
  .get("/tickets/:id", allow("support.view"), (c) =>
    c.json(findTicket(c, ticketsOf(c))),
  )
  .post("/tickets", allow("support.view"), async (c) => {
    const { subject, topic, text } = await body(c, ticketInput)
    const tickets = ticketsOf(c)
    const { account } = c.get("session")
    const last = Math.max(204, ...tickets.map(({ id }) => Number(id)))
    const ticket = createTicket(
      String(last + 1),
      subject,
      topic,
      "open",
      { id: "1", name: account.business ?? "" },
      [["business", account.name, text, 0]],
    )
    tickets.push(ticket)
    return c.json(ticket, 201)
  })
  .post("/tickets/:id/reply", allow("support.view"), async (c) => {
    const ticket = findTicket(c, ticketsOf(c))
    const { text } = await body(c, ticketReply)
    addReply(ticket, "business", c.get("session").account.name, text)
    return c.json(ticket)
  })
  .post("/tickets/:id/close", allow("support.view"), (c) => {
    const ticket = findTicket(c, ticketsOf(c))
    ticket.status = "closed"
    return c.json(ticket)
  })
