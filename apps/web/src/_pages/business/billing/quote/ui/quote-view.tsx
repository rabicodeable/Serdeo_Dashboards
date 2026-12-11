"use client"

import { type QuoteDetails } from "@serdeo/contracts/billing"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { DetailsList } from "@serdeo/ui/patterns/details-list"
import { Notice } from "@serdeo/ui/patterns/notice"
import { ActionBar, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Section } from "@serdeo/ui/patterns/section"
import {
  DocumentPaper,
  quoteQueries,
  QuoteStatusBadge,
} from "@/entities/billing"
import { useQuoteActions } from "@/features/change-document"
import { CreateJob } from "@/features/create-job"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { BackLink, LinkTools, LoadError, PaperSkeleton } from "@/shared/ui"

export function QuoteView({ id }: { id: string }) {
  const query = useQuery(quoteQueries.details(id))

  if (query.data) return <LoadedQuote quote={query.data} />
  return query.isError ? <LoadError query={query} /> : <PaperSkeleton />
}

function LoadedQuote({ quote }: { quote: QuoteDetails }) {
  const t = useTranslations("billing")
  const can = useCan()
  const format = useFormat()
  const { buttons, menu, windows } = useQuoteActions(quote)
  const { status, customer, invoice } = quote

  const actions = (
    <>
      {buttons}
      {status === "approved" && can("job.manage") && (
        <CreateJob customerId={customer.id} />
      )}
    </>
  )

  return (
    <>
      <PageHeader
        back={<BackLink href={routes.quotes} />}
        title={quote.number}
        badge={<QuoteStatusBadge status={status} />}
        description={customer.name}
        actions={
          <>
            <div className="flex gap-2 max-md:hidden">{actions}</div>
            {menu}
          </>
        }
      />

      {status === "changes" && (
        <Notice tone="warning" title={t("quote.changes")}>
          <span dir="auto">{quote.message}</span>
        </Notice>
      )}
      {status === "expired" && (
        <Notice tone="warning" title={t("quote.expired")}>
          {t("quote.expiredHelp")}
        </Notice>
      )}
      {quote.depositDue && (
        <Notice tone="info" title={t("quote.depositDue")}>
          {t("quote.depositDueHelp")}
        </Notice>
      )}

      <div className="grid items-start gap-4 max-md:pb-16 md:gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <DocumentPaper document={quote} />
        </div>
        <div className="flex flex-col gap-4 md:gap-6">
          <Section title={t("quote.details")}>
            <DetailsList
              items={[
                {
                  label: t("columns.customer"),
                  value: (
                    <Link
                      href={routes.customer(customer.id)}
                      className="text-primary hover:underline"
                    >
                      {customer.name}
                    </Link>
                  ),
                },
                {
                  label: t("columns.validUntil"),
                  value: format.date(quote.validUntil),
                },
                { label: t("quote.signedBy"), value: quote.signedBy },
                {
                  label: t("quote.deposit"),
                  value:
                    quote.deposit > 0 &&
                    t(quote.depositPaid ? "quote.received" : "quote.waiting"),
                },
                {
                  label: t("columns.invoice"),
                  value: invoice && (
                    <Link
                      href={routes.invoice(invoice.id)}
                      className="text-primary hover:underline"
                    >
                      {invoice.number || t("paper.draft")}
                    </Link>
                  ),
                },
              ].map(({ label, value }) => ({ label, value: value || null }))}
            />
          </Section>
          <Section title={t("quote.share")}>
            <LinkTools link={quote.link} />
          </Section>
        </div>
      </div>

      {(buttons || status === "approved") && <ActionBar>{actions}</ActionBar>}
      {windows}
    </>
  )
}
