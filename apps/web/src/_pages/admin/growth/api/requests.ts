import { funnel, requestList } from "@serdeo/contracts/operations"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"
import { listQuery } from "@/shared/list"

export const requestsQuery = listQuery("platform/requests", requestList)

export const funnelQuery = queryOptions({
  queryKey: ["platform/requests", "funnel"],
  queryFn: ({ signal }) => api(funnel, "/platform/requests/funnel", { signal }),
})
