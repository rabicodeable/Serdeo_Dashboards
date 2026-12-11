import {
  quoteSorts,
  quoteStatuses,
  quoteViews,
} from "@serdeo/contracts/billing"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const quoteParams = {
  ...listParams(quoteViews, quoteSorts, { sort: "number", desc: true }),
  status: oneOf(quoteStatuses),
}

export const loadQuoteParams = createLoader(quoteParams)
