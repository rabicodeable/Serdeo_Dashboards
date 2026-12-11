import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { teamQuery } from "../api/team-query"
import { loadTeamParams } from "../model/params"
import { Team } from "./team"

export const generateMetadata = pageTitle("team.title")

export async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("team.view")
  const params = await loadTeamParams(searchParams)

  return (
    <Prefetch queries={[teamQuery(params)]}>
      <Team />
    </Prefetch>
  )
}
