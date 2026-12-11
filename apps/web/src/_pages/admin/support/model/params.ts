import {
  ticketPriorities,
  ticketSorts,
  ticketTopics,
  ticketViews,
} from "@serdeo/contracts/ticket"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const supportParams = {
  ...listParams(ticketViews, ticketSorts, { sort: "updated", desc: true }),
  topic: oneOf(ticketTopics),
  priority: oneOf(ticketPriorities),
}

export const loadSupportParams = createLoader(supportParams)
