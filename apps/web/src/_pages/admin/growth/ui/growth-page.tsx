import { useTranslations } from "next-intl"
import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { ListSkeleton } from "@/shared/list"
import { funnelQuery, requestsQuery } from "../api/requests"
import { loadRequestParams } from "../model/params"
import { Requests } from "./requests"

export const generateMetadata = pageTitle("admin.growth.title")

export const GrowthLoading = () => (
  <ListSkeleton title={useTranslations("admin.growth")("title")} />
)

export async function GrowthPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("platform.marketing.view")
  const params = await loadRequestParams(searchParams)

  return (
    <Prefetch queries={[requestsQuery(params), funnelQuery]}>
      <Requests />
    </Prefetch>
  )
}
