import { ticketSorts, ticketViews } from "@serdeo/contracts/ticket"
import { createLoader } from "nuqs/server"

import { listParams } from "@/shared/list/index.server"

export const helpParams = listParams(ticketViews, ticketSorts, {
  sort: "updated",
  desc: true,
})

export const loadHelpParams = createLoader(helpParams)
