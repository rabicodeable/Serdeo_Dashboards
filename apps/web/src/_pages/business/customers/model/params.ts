import { customerSorts, customerViews } from "@serdeo/contracts/customer"
import { sources } from "@serdeo/contracts/source"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const customerParams = {
  ...listParams(customerViews, customerSorts, { sort: "name", desc: false }),
  source: oneOf(sources),
}

export const loadCustomerParams = createLoader(customerParams)
