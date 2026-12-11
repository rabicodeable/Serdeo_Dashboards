import { type DocumentKind } from "@serdeo/contracts/billing"

import {
  billingSettingsQuery,
  invoiceQueries,
  quoteQueries,
} from "@/entities/billing"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { catalogQueries } from "@/shared/catalog"
import { pageTitle } from "@/shared/i18n/index.server"
import { EditDocumentView } from "./edit-document-view"

export const generateQuoteMetadata = pageTitle("billing.quotes.title")
export const generateInvoiceMetadata = pageTitle("billing.invoices.title")

const lists = [
  billingSettingsQuery,
  catalogQueries.customers,
  catalogQueries.services,
]

const newPage = (kind: DocumentKind) =>
  async function NewDocumentPage({
    searchParams,
  }: {
    searchParams: Promise<{ customer?: string | string[] }>
  }) {
    await requirePermission(
      kind === "quotes" ? "quote.manage" : "invoice.manage",
    )
    const { customer } = await searchParams

    return (
      <Prefetch queries={lists}>
        <EditDocumentView
          kind={kind}
          customerId={typeof customer === "string" ? customer : undefined}
        />
      </Prefetch>
    )
  }

const editPage = (kind: DocumentKind) =>
  async function EditDocumentPage({
    params,
  }: {
    params: Promise<{ id: string }>
  }) {
    const isQuote = kind === "quotes"
    await requirePermission(isQuote ? "quote.manage" : "invoice.manage")
    const { id } = await params

    return (
      <Prefetch
        queries={[
          ...lists,
          isQuote ? quoteQueries.details(id) : invoiceQueries.details(id),
        ]}
      >
        <EditDocumentView kind={kind} id={id} />
      </Prefetch>
    )
  }

export const NewQuotePage = newPage("quotes")
export const NewInvoicePage = newPage("invoices")
export const EditQuotePage = editPage("quotes")
export const EditInvoicePage = editPage("invoices")
