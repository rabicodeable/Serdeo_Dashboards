import { leadSorts, leadViews } from "@serdeo/contracts/lead"
import { sources } from "@serdeo/contracts/source"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const leadParams = {
  ...listParams(leadViews, leadSorts, { sort: "created", desc: true }),
  source: oneOf(sources),
}

export const loadLeadParams = createLoader(leadParams)
