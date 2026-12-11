import { health } from "@serdeo/contracts/operations"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"

/** Read again every minute while the page is open. */
export const healthQuery = queryOptions({
  queryKey: ["platform/health"],
  queryFn: ({ signal }) => api(health, "/platform/health", { signal }),
  refetchInterval: 60_000,
})
