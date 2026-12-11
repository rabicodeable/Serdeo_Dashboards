import {
  convertedLead,
  leadBoard,
  leadList,
  type convertTargets,
  type LeadBoard,
  type LeadStatus,
} from "@serdeo/contracts/lead"
import {
  keepPreviousData,
  queryOptions,
  useQueryClient,
} from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { z } from "zod"

import { toast } from "@serdeo/ui/components/toast"
import { api, errorCode, useAction } from "@/shared/api"
import { listQuery, type ListSearch } from "@/shared/list"

export const leadsQuery = listQuery("leads", leadList)

export type BoardSearch = { q: string; source: string[] }

export const boardQuery = (search: BoardSearch) =>
  queryOptions({
    queryKey: ["leads", "board", search],
    queryFn: ({ signal }) => api(leadBoard, "/leads/board", { search, signal }),
    placeholderData: keepPreviousData,
  })

const path = (id: string) => `/leads/${encodeURIComponent(id)}`

export const moveLead = (
  id: string,
  body: { status: LeadStatus; lostReason: string },
) => api(z.object({}), `${path(id)}/status`, { method: "PATCH", body })

/** Makes a customer, or finds the one with the same phone number. */
export const convertLead = (id: string, to: (typeof convertTargets)[number]) =>
  api(convertedLead, `${path(id)}/convert`, { body: { to } })

/** Everything a lead change can touch: lists, board, Home and the menu counts. */
export const useRefreshLeads = () => {
  const cache = useQueryClient()
  return () =>
    Promise.all(
      [["leads"], ["dashboard"], ["notifications"]].map((queryKey) =>
        cache.invalidateQueries({ queryKey }),
      ),
    )
}

/** The card moves at once. If the server says no, it goes back. */
export function useMoveLead() {
  const cache = useQueryClient()
  const t = useTranslations("errors")
  const refresh = useRefreshLeads()
  const key = ["leads", "board"]

  return useAction({
    mutationFn: ({ id, status }: { id: string; status: LeadStatus }) =>
      moveLead(id, { status, lostReason: "" }),
    onMutate: async ({ id, status }) => {
      await cache.cancelQueries({ queryKey: key })
      const before = cache.getQueriesData<LeadBoard>({ queryKey: key })
      cache.setQueriesData<LeadBoard>(
        { queryKey: key },
        (board) => board && moveCard(board, id, status),
      )
      return before
    },
    onError: (error, _, before) => {
      for (const [queryKey, board] of before ?? []) {
        cache.setQueryData(queryKey, board)
      }
      const code = errorCode(error)
      toast.error({ title: t(`${code}.title`), description: t(`${code}.help`) })
    },
    onSettled: refresh,
  })
}

/** The board with one card in another column, and the totals to match. */
export function moveCard(board: LeadBoard, id: string, status: LeadStatus) {
  const card = board
    .flatMap(({ items }) => items)
    .find((lead) => lead.id === id)
  if (!card || card.status === status) return board
  return board.map((column) => {
    if (column.status === card.status) {
      return {
        ...column,
        total: column.total - 1,
        value: column.value - card.value,
        items: column.items.filter((lead) => lead.id !== id),
      }
    }
    if (column.status === status) {
      return {
        ...column,
        total: column.total + 1,
        value: column.value + card.value,
        items: [{ ...card, status }, ...column.items],
      }
    }
    return column
  })
}

/** What the board sends: only search and source. */
export const boardSearch = ({ q, source }: BoardSearch): BoardSearch => ({
  q,
  source,
})

/** What the list sends. Board or list is only for the page. */
export const listSearch = ({ layout: _, ...search }: ListSearch): ListSearch =>
  search
