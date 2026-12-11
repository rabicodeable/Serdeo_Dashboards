import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { boardQuery, boardSearch, leadsQuery, listSearch } from "../api/leads"
import { loadLeadParams } from "../model/params"
import { Leads } from "./leads"

export const generateMetadata = pageTitle("leads.title")

export async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("lead.view")
  const params = await loadLeadParams(searchParams)

  return (
    <Prefetch
      queries={[
        params.layout === "board"
          ? boardQuery(boardSearch(params))
          : leadsQuery(listSearch(params)),
      ]}
    >
      <Leads />
    </Prefetch>
  )
}
