import { type SearchParams } from "nuqs/server"

import { catalogQueries } from "@/entities/catalog"
import { jobQueries } from "@/entities/job"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { loadJobParams } from "../model/params"
import { Jobs } from "./jobs"

export const generateMetadata = pageTitle("jobs.title")

export async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("job.view")
  const params = await loadJobParams(searchParams)

  return (
    <Prefetch queries={[jobQueries.list(params), catalogQueries.technicians]}>
      <Jobs />
    </Prefetch>
  )
}
