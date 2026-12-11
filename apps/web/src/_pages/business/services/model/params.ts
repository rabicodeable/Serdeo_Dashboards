import { serviceSorts, serviceViews, skills } from "@serdeo/contracts/service"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const serviceParams = {
  ...listParams(serviceViews, serviceSorts, { sort: "name", desc: false }),
  skill: oneOf(skills),
}

export const loadServiceParams = createLoader(serviceParams)
