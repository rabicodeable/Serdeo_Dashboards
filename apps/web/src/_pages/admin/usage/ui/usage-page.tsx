import { useTranslations } from "next-intl"
import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { ListSkeleton } from "@/shared/list"
import { usageFiguresQuery, usageQuery } from "../api/usage"
import { loadUsageParams } from "../model/params"
import { Usage } from "./usage"

export const generateMetadata = pageTitle("admin.usage.title")

export const UsageLoading = () => (
  <ListSkeleton title={useTranslations("admin.usage")("title")} />
)

export async function UsagePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("platform.usage.view")
  const params = await loadUsageParams(searchParams)

  return (
    <Prefetch queries={[usageQuery(params), usageFiguresQuery]}>
      <Usage />
    </Prefetch>
  )
}
