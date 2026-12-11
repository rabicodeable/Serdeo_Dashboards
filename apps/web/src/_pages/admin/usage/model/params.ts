import { usageSorts, usageViews } from "@serdeo/contracts/operations"
import { plans } from "@serdeo/contracts/platform"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const usageParams = {
  ...listParams(usageViews, usageSorts, { sort: "cost", desc: true }),
  plan: oneOf(plans),
}

export const loadUsageParams = createLoader(usageParams)
