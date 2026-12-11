import {
  invoiceSorts,
  invoiceStatuses,
  invoiceViews,
} from "@serdeo/contracts/billing"
import { createLoader } from "nuqs/server"

import { listParams, oneOf } from "@/shared/list/index.server"

export const invoiceParams = {
  ...listParams(invoiceViews, invoiceSorts, { sort: "number", desc: true }),
  status: oneOf(invoiceStatuses),
}

export const loadInvoiceParams = createLoader(invoiceParams)
