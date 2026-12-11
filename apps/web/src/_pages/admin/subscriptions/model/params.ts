import {
  issueReasons,
  issueSorts,
  issueStates,
} from "@serdeo/contracts/operations"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const subscriptionParams = {
  ...listParams(issueStates, issueSorts, { sort: "date", desc: true }),
  reason: oneOf(issueReasons),
}

export const loadSubscriptionParams = createLoader(subscriptionParams)
