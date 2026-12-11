import { staff } from "@serdeo/contracts/staff"
import { ticketDetails } from "@serdeo/contracts/ticket"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"

const pathOf = (id: string) => `/platform/tickets/${encodeURIComponent(id)}`

export const colleaguesQuery = queryOptions({
  queryKey: ["platform/staff"],
  queryFn: ({ signal }) => api(staff, "/platform/staff", { signal }),
})

export const handleTicket = (id: string, body: unknown) =>
  api(ticketDetails, pathOf(id), { method: "PATCH", body })

export const addTicketNote = (id: string, text: string) =>
  api(ticketDetails, `${pathOf(id)}/notes`, { body: { text } })
