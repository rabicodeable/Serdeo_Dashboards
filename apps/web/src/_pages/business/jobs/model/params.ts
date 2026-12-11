import { jobSorts, jobStatuses, jobViews } from "@serdeo/contracts/job"
import { createLoader, parseAsArrayOf, parseAsString } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const jobParams = {
  ...listParams(jobViews, jobSorts, { sort: "date", desc: true }),
  status: oneOf(jobStatuses),
  technician: parseAsArrayOf(parseAsString).withDefault([]),
}

export const loadJobParams = createLoader(jobParams)
