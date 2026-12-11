import {
  chatDetails,
  chatList,
  type ChatDetails,
} from "@serdeo/contracts/inbox"
import {
  keepPreviousData,
  queryOptions,
  useQueryClient,
} from "@tanstack/react-query"

import { api, useAction } from "@/shared/api"

/** New messages show up by themselves. Live updates replace this later. */
const refetchInterval = 15_000

export const chatsQuery = (search: { view: string; q: string }) =>
  queryOptions({
    queryKey: ["inbox", "list", search],
    queryFn: ({ signal }) => api(chatList, "/inbox", { search, signal }),
    placeholderData: keepPreviousData,
    refetchInterval,
  })

const pathOf = (id: string) => `/inbox/${encodeURIComponent(id)}`

export const chatQuery = (id: string) =>
  queryOptions({
    queryKey: ["inbox", "chat", id],
    queryFn: ({ signal }) => api(chatDetails, pathOf(id), { signal }),
    refetchInterval,
  })

/** Every change answers with the whole chat, which is shown at once. */
export function useChatAction(id: string, onDone?: (path: string) => void) {
  const cache = useQueryClient()

  return useAction({
    mutationFn: ({ path, body = {} }: { path: string; body?: unknown }) =>
      api(chatDetails, `${pathOf(id)}/${path}`, { body }),
    onSuccess: (chat: ChatDetails, { path }) => {
      cache.setQueryData(chatQuery(id).queryKey, chat)
      void cache.invalidateQueries({ queryKey: ["inbox", "list"] })
      onDone?.(path)
    },
  })
}
