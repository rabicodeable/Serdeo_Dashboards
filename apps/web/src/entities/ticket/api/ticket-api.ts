import { ticketDetails, ticketList } from "@serdeo/contracts/ticket"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"
import { listQuery } from "@/shared/list"

/** The business sees its own questions, Serdeo staff see all of them. */
export type TicketSource = "tickets" | "platform/tickets"

const pathOf = (source: TicketSource, id: string) =>
  `/${source}/${encodeURIComponent(id)}`

export const ticketQueries = (source: TicketSource) => ({
  list: listQuery(source, ticketList),
  details: (id: string) =>
    queryOptions({
      queryKey: [source, "details", id],
      queryFn: ({ signal }) =>
        api(ticketDetails, pathOf(source, id), { signal }),
    }),
})

export const replyToTicket = (source: TicketSource, id: string, text: string) =>
  api(ticketDetails, `${pathOf(source, id)}/reply`, { body: { text } })

export const closeTicket = (source: TicketSource, id: string) =>
  api(ticketDetails, `${pathOf(source, id)}/close`, { body: {} })
