import { type SearchParams } from "nuqs/server"

import { quoteQueries } from "@/entities/billing"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { loadQuoteParams } from "../model/params"
import { Quotes } from "./quotes"

export const generateMetadata = pageTitle("billing.quotes.title")

export async function QuotesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("quote.view")
  const params = await loadQuoteParams(searchParams)

  return (
    <Prefetch queries={[quoteQueries.list(params), quoteQueries.summary]}>
      <Quotes />
    </Prefetch>
  )
}
