import { businessUsageList, usageFigures } from "@serdeo/contracts/operations"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"
import { listQuery } from "@/shared/list"

export const usageQuery = listQuery("platform/usage", businessUsageList)

export const usageFiguresQuery = queryOptions({
  queryKey: ["platform/usage", "figures"],
  queryFn: ({ signal }) =>
    api(usageFigures, "/platform/usage/figures", { signal }),
})
