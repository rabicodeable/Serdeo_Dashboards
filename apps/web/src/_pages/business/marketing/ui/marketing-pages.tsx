import { useTranslations } from "next-intl"
import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { ListSkeleton } from "@/shared/list"
import { campaignsQuery, promoCodesQuery, reviewsQuery } from "../api/marketing"
import { loadCampaignParams, loadPromoParams } from "../model/params"
import { Campaigns } from "./campaigns"
import { PromoCodes } from "./promo-codes"
import { ReviewRequests } from "./review-requests"

type Props = { searchParams: Promise<SearchParams> }

export const generateMetadata = pageTitle("marketing.title")

export const MarketingLoading = () => (
  <ListSkeleton title={useTranslations("marketing")("title")} />
)

export async function CampaignsPage({ searchParams }: Props) {
  await requirePermission("marketing.view")
  const params = await loadCampaignParams(searchParams)

  return (
    <Prefetch queries={[campaignsQuery(params)]}>
      <Campaigns />
    </Prefetch>
  )
}

export async function PromoCodesPage({ searchParams }: Props) {
  await requirePermission("marketing.view")
  const params = await loadPromoParams(searchParams)

  return (
    <Prefetch queries={[promoCodesQuery(params)]}>
      <PromoCodes />
    </Prefetch>
  )
}

export async function ReviewsPage() {
  await requirePermission("marketing.view")

  return (
    <Prefetch queries={[reviewsQuery]}>
      <ReviewRequests />
    </Prefetch>
  )
}
