import { dashboard } from "@serdeo/contracts/dashboard"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"

export const dashboardQuery = queryOptions({
  queryKey: ["dashboard"],
  queryFn: ({ signal }) => api(dashboard, "/dashboard", { signal }),
  // Jobs change all day, so this is always checked again
  staleTime: 0,
  // Bookings, payments and messages arrive all day. Checked again while the page is open
  refetchInterval: 30_000,
})
