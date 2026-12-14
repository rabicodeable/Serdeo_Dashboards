import { trackingBoard } from "@serdeo/contracts/tracking"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"

/** Asked again every 10 seconds. A live connection can replace this later. */
export const trackingQuery = queryOptions({
  queryKey: ["tracking"],
  queryFn: ({ signal }) => api(trackingBoard, "/tracking", { signal }),
  refetchInterval: 10_000,
})
