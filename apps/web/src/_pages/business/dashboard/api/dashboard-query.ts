import { dashboard } from "@serdeo/contracts/dashboard"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"

export const dashboardQuery = queryOptions({
  queryKey: ["dashboard"],
  queryFn: ({ signal }) => api(dashboard, "/dashboard", { signal }),
  // Jobs change all day, so this is always checked again
  staleTime: 0,
})
