import { quoteQueries } from "@/entities/billing"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { QuoteView } from "./quote-view"

export const generateMetadata = pageTitle("billing.quotes.title")

export async function QuotePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePermission("quote.view")
  const { id } = await params

  return (
    <Prefetch queries={[quoteQueries.details(id)]}>
      <QuoteView id={id} />
    </Prefetch>
  )
}
