import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { servicesQuery } from "../api/services-query"
import { loadServiceParams } from "../model/params"
import { Services } from "./services"

export const generateMetadata = pageTitle("services.title")

export async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("service.view")
  const params = await loadServiceParams(searchParams)

  return (
    <Prefetch queries={[servicesQuery(params)]}>
      <Services />
    </Prefetch>
  )
}
