import { useTranslations } from "next-intl"
import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { ListSkeleton } from "@/shared/list"
import {
  subscriptionFiguresQuery,
  subscriptionsQuery,
} from "../api/subscriptions"
import { loadSubscriptionParams } from "../model/params"
import { Subscriptions } from "./subscriptions"

export const generateMetadata = pageTitle("admin.subscriptions.title")

export const SubscriptionsLoading = () => (
  <ListSkeleton title={useTranslations("admin.subscriptions")("title")} />
)

export async function SubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("platform.billing.view")
  const params = await loadSubscriptionParams(searchParams)

  return (
    <Prefetch queries={[subscriptionsQuery(params), subscriptionFiguresQuery]}>
      <Subscriptions />
    </Prefetch>
  )
}
