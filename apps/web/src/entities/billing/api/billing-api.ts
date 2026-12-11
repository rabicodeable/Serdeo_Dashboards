import {
  billingSettings,
  billingSummary,
  checkout,
  customerDocument,
  documentReference,
  invoiceDetails,
  invoiceList,
  paymentList,
  quoteDetails,
  quoteList,
  type DocumentInput,
  type DocumentKind,
  type quoteAnswer,
} from "@serdeo/contracts/billing"
import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { type z } from "zod"

import { api } from "@/shared/api"
import { type ListSearch } from "@/shared/list"

const listQuery = <T extends z.ZodType>(name: string, schema: T) => ({
  list: (search: ListSearch) =>
    queryOptions({
      queryKey: [name, "list", search],
      queryFn: ({ signal }) => api(schema, `/${name}`, { search, signal }),
      placeholderData: keepPreviousData,
    }),

  summary: queryOptions({
    queryKey: [name, "summary"],
    queryFn: ({ signal }) =>
      api(billingSummary, `/${name}/summary`, { signal }),
  }),
})

const detailsQuery =
  <T extends z.ZodType>(name: string, schema: T) =>
  (id: string) =>
    queryOptions({
      queryKey: [name, "details", id],
      queryFn: ({ signal }) =>
        api(schema, `/${name}/${encodeURIComponent(id)}`, { signal }),
    })

export const quoteQueries = {
  ...listQuery("quotes", quoteList),
  details: detailsQuery("quotes", quoteDetails),
}

export const invoiceQueries = {
  ...listQuery("invoices", invoiceList),
  details: detailsQuery("invoices", invoiceDetails),
}

export const paymentQueries = listQuery("payments", paymentList)

export const billingSettingsQuery = queryOptions({
  queryKey: ["billing-settings"],
  queryFn: ({ signal }) =>
    api(billingSettings, "/billing/settings", { signal }),
})

const pathOf = (kind: DocumentKind, id: string) =>
  `/${kind}/${encodeURIComponent(id)}`

/** Adds a draft, or changes one when there is an ID. */
export const saveDocument = (
  kind: DocumentKind,
  body: DocumentInput,
  id?: string,
) =>
  id
    ? api(documentReference, pathOf(kind, id), { method: "PATCH", body })
    : api(documentReference, `/${kind}`, { body })

export const deleteDocument = (kind: DocumentKind, id: string) =>
  api(documentReference, pathOf(kind, id), { method: "DELETE" })

export const changeDocument = (
  kind: DocumentKind,
  id: string,
  action: string,
  body: unknown = {},
) => api(documentReference, `${pathOf(kind, id)}/${action}`, { body })

const linkPath = (token: string) =>
  `/public/documents/${encodeURIComponent(token)}`

/** What a customer sees through the link. The token is the key. */
export const customerDocumentQuery = (token: string) =>
  queryOptions({
    queryKey: ["customer-document", token],
    queryFn: ({ signal }) => api(customerDocument, linkPath(token), { signal }),
  })

export const answerQuote = (token: string, body: z.input<typeof quoteAnswer>) =>
  api(customerDocument, `${linkPath(token)}/answer`, { body })

export const startCheckout = (token: string) =>
  api(checkout, `${linkPath(token)}/checkout`, { body: {} })
