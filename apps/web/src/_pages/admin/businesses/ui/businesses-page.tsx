import { type SearchParams } from "nuqs/server"

import { businessQueries } from "@/entities/business"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { loadBusinessParams } from "../model/params"
import { Businesses } from "./businesses"

export const generateMetadata = pageTitle("platform.businesses.title")

export async function BusinessesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("platform.business.view")
  const params = await loadBusinessParams(searchParams)

  return (
    <Prefetch queries={[businessQueries.list(params)]}>
      <Businesses />
    </Prefetch>
  )
}
