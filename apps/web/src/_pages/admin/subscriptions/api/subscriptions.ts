import {
  subscriptionFigures,
  subscriptionIssues,
} from "@serdeo/contracts/operations"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"
import { listQuery } from "@/shared/list"

export const subscriptionsQuery = listQuery(
  "platform/subscriptions",
  subscriptionIssues,
)

export const subscriptionFiguresQuery = queryOptions({
  queryKey: ["platform/subscriptions", "figures"],
  queryFn: ({ signal }) =>
    api(subscriptionFigures, "/platform/subscriptions/figures", { signal }),
})
