"use client"

import { useQueryStates, type UseQueryStatesKeysMap } from "nuqs"

export type ListState = {
  view: string
  q: string
  sort: string
  desc: boolean
  page: number
}

/** The state with its filters, as it is sent to the API. */
export type ListSearch = ListState &
  Record<string, string | number | boolean | string[]>

/** Any change goes back to the first page, except moving between pages. */
export function useListState<Params extends UseQueryStatesKeysMap>(
  params: Params,
) {
  const [state, setState] = useQueryStates(params)

  const change = (patch: Record<string, unknown>) =>
    void setState({ page: null, ...patch } as Parameters<typeof setState>[0])

  return [state, change] as const
}
