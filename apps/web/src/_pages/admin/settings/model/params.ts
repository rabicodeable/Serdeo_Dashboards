import { auditSorts, auditTypes } from "@serdeo/contracts/staff"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const auditParams = {
  ...listParams(["all"], auditSorts, { sort: "at", desc: true }),
  type: oneOf(auditTypes),
}

export const loadAuditParams = createLoader(auditParams)
