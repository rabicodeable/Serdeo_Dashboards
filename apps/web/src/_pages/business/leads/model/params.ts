import { leadLayouts, leadSorts, leadViews } from "@serdeo/contracts/lead"
import { sources } from "@serdeo/contracts/source"
import { createLoader, parseAsStringLiteral } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const leadParams = {
  ...listParams(leadViews, leadSorts, { sort: "created", desc: true }),
  source: oneOf(sources),
  /** The board is the default. The list shows every lead, with pages. */
  layout: parseAsStringLiteral(leadLayouts).withDefault("board"),
}

export const loadLeadParams = createLoader(leadParams)
