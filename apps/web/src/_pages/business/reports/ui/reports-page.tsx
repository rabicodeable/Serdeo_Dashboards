import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { reportQuery } from "../api/report-query"
import { loadReportParams } from "../model/params"
import { Reports } from "./reports"

export const generateMetadata = pageTitle("reports.title")

export async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("report.view")
  const { range } = await loadReportParams(searchParams)

  return (
    <Prefetch queries={[reportQuery(range)]}>
      <Reports />
    </Prefetch>
  )
}
