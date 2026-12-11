"use client"

import {
  type DocumentKind,
  type InvoiceDetails,
  type QuoteDetails,
} from "@serdeo/contracts/billing"
import { useQuery, type UseQueryOptions } from "@tanstack/react-query"

import {
  billingSettingsQuery,
  invoiceQueries,
  quoteQueries,
} from "@/entities/billing"
import { DocumentForm } from "@/features/edit-document"
import { LoadError, PaperSkeleton } from "@/shared/ui"

export function EditDocumentView({
  kind,
  id = "",
  customerId,
}: {
  kind: DocumentKind
  id?: string
  customerId?: string
}) {
  const details =
    kind === "quotes" ? quoteQueries.details(id) : invoiceQueries.details(id)
  const settings = useQuery(billingSettingsQuery)
  const document = useQuery({
    ...(details as UseQueryOptions<QuoteDetails | InvoiceDetails>),
    enabled: !!id,
  })

  if (settings.isError) return <LoadError query={settings} />
  if (document.isError) return <LoadError query={document} />
  if (!settings.data || (id && !document.data)) return <PaperSkeleton />

  return (
    <DocumentForm
      kind={kind}
      settings={settings.data}
      document={document.data}
      customerId={customerId}
    />
  )
}
