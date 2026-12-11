import { memberSorts, memberViews } from "@serdeo/contracts/team"
import { createLoader } from "nuqs/server"

import { listParams } from "@/shared/list/index.server"

export const teamParams = listParams(memberViews, memberSorts, {
  sort: "name",
  desc: false,
})

export const loadTeamParams = createLoader(teamParams)
