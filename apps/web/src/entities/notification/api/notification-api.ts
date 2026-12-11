import { notifications } from "@serdeo/contracts/notification"
import { queryOptions, useQueryClient } from "@tanstack/react-query"
import { z } from "zod"

import { api, useAction } from "@/shared/api"

export const notificationsQuery = queryOptions({
  queryKey: ["notifications"],
  queryFn: ({ signal }) => api(notifications, "/notifications", { signal }),
  // New bookings, payments and messages show up without reloading the page
  refetchInterval: 30_000,
})

/** Without IDs, all of them. */
export const markRead = (ids?: string[]) =>
  api(z.object({}), "/notifications/read", { body: { ids } })

export function useMarkRead() {
  const cache = useQueryClient()
  return useAction({
    mutationFn: markRead,
    onSuccess: () => cache.invalidateQueries(notificationsQuery),
  })
}
