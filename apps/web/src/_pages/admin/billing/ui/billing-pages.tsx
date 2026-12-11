import { useTranslations } from "next-intl"
import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { ListSkeleton } from "@/shared/list"
import { couponsQuery, plansQuery, pricesQuery } from "../api/billing"
import { loadCouponParams } from "../model/params"
import { Coupons } from "./coupons"
import { Plans } from "./plans"
import { Prices } from "./prices"

export const generateMetadata = pageTitle("admin.billing.title")

export const BillingLoading = () => (
  <ListSkeleton title={useTranslations("admin.billing")("title")} />
)

export async function PricesPage() {
  await requirePermission("platform.billing.view")

  return (
    <Prefetch queries={[pricesQuery]}>
      <Prices />
    </Prefetch>
  )
}

export async function PlansPage() {
  await requirePermission("platform.billing.view")

  return (
    <Prefetch queries={[plansQuery]}>
      <Plans />
    </Prefetch>
  )
}

export async function CouponsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("platform.billing.view")
  const params = await loadCouponParams(searchParams)

  return (
    <Prefetch queries={[couponsQuery(params)]}>
      <Coupons />
    </Prefetch>
  )
}
