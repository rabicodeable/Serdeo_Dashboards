import { invoiceQueries } from "@/entities/billing"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { InvoiceView } from "./invoice-view"

export const generateMetadata = pageTitle("billing.invoices.title")

export async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePermission("invoice.view")
  const { id } = await params

  return (
    <Prefetch queries={[invoiceQueries.details(id)]}>
      <InvoiceView id={id} />
    </Prefetch>
  )
}
