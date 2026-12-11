import {
  businessSorts,
  businessStatuses,
  businessViews,
  plans,
} from "@serdeo/contracts/platform"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const businessParams = {
  ...listParams(businessViews, businessSorts, { sort: "joined", desc: true }),
  status: oneOf(businessStatuses),
  plan: oneOf(plans),
}

export const loadBusinessParams = createLoader(businessParams)
