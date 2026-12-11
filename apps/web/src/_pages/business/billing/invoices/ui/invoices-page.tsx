import { type SearchParams } from "nuqs/server"

import { invoiceQueries } from "@/entities/billing"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { loadInvoiceParams } from "../model/params"
import { Invoices } from "./invoices"

export const generateMetadata = pageTitle("billing.invoices.title")

export async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("invoice.view")
  const params = await loadInvoiceParams(searchParams)

  return (
    <Prefetch queries={[invoiceQueries.list(params), invoiceQueries.summary]}>
      <Invoices />
    </Prefetch>
  )
}
