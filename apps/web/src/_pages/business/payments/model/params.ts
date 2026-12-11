import {
  paymentMethods,
  paymentSorts,
  paymentViews,
} from "@serdeo/contracts/billing"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const paymentParams = {
  ...listParams(paymentViews, paymentSorts, { sort: "date", desc: true }),
  method: oneOf(paymentMethods),
}

export const loadPaymentParams = createLoader(paymentParams)
