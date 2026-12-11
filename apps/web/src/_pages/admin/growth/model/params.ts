import {
  requestKinds,
  requestSorts,
  requestViews,
} from "@serdeo/contracts/operations"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const requestParams = {
  ...listParams(requestViews, requestSorts, { sort: "created", desc: true }),
  kind: oneOf(requestKinds),
}

export const loadRequestParams = createLoader(requestParams)
