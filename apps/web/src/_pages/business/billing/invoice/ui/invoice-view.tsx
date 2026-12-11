"use client"

import { type InvoiceDetails } from "@serdeo/contracts/billing"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { Dots } from "@serdeo/ui/patterns/dots"
import { DetailsList } from "@serdeo/ui/patterns/details-list"
import { Notice } from "@serdeo/ui/patterns/notice"
import { ActionBar, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Section } from "@serdeo/ui/patterns/section"
import {
  DocumentPaper,
  invoiceQueries,
  InvoiceStatusBadge,
  PaymentStatusBadge,
} from "@/entities/billing"
import { useInvoiceActions } from "@/features/change-document"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { BackLink, LinkTools, LoadError, PaperSkeleton } from "@/shared/ui"

const link = "text-primary hover:underline"

export function InvoiceView({ id }: { id: string }) {
  const query = useQuery(invoiceQueries.details(id))

  if (query.data) return <LoadedInvoice invoice={query.data} />
  return query.isError ? <LoadError query={query} /> : <PaperSkeleton />
}

function LoadedInvoice({ invoice }: { invoice: InvoiceDetails }) {
  const t = useTranslations("billing")
  const format = useFormat()
  const { buttons, menu, windows } = useInvoiceActions(invoice)
  const { status, customer, job, quote, payments, currency } = invoice

  return (
    <>
      <PageHeader
        back={<BackLink href={routes.invoices} />}
        title={invoice.number || t("invoice.draft")}
        badge={<InvoiceStatusBadge status={status} />}
        description={customer.name}
        actions={
          <>
            <div className="flex gap-2 max-md:hidden">{buttons}</div>
            {menu}
          </>
        }
      />

      {status === "void" && (
        <Notice tone="error" title={t("invoice.void")}>
          <span dir="auto">{invoice.voidReason}</span>
        </Notice>
      )}
      {status === "overdue" && invoice.due && (
        <Notice tone="warning" title={t("invoice.overdue")}>
          {t("invoice.overdueHelp", { date: format.date(invoice.due) })}
        </Notice>
      )}

      <div className="grid items-start gap-4 max-md:pb-16 md:gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <DocumentPaper document={invoice} />
        </div>
        <div className="flex flex-col gap-4 md:gap-6">
          <Section title={t("invoice.payments")}>
            {payments.length ? (
              <ul className="-my-3 divide-y">
                {payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex justify-between gap-3 py-3"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium">
                        {t(`method.${payment.method}`)}
                      </span>
                      <span className="block text-[0.8125rem] text-muted-foreground">
                        <Dots
                          items={[format.date(payment.date), payment.reference]}
                        />
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1">
                      <span className="font-semibold tabular-nums">
                        {format.money(payment.amount, currency)}
                      </span>
                      <PaymentStatusBadge status={payment.status} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{t("invoice.noPayments")}</p>
            )}
          </Section>
          <Section title={t("quote.details")}>
            <DetailsList
              items={[
                {
                  label: t("columns.customer"),
                  value: (
                    <Link href={routes.customer(customer.id)} className={link}>
                      {customer.name}
                    </Link>
                  ),
                },
                {
                  label: t("invoice.job"),
                  value: job && (
                    <Link href={routes.job(job.id)} className={link}>
                      {job.number}
                    </Link>
                  ),
                },
                {
                  label: t("columns.quote"),
                  value: quote && (
                    <Link href={routes.quote(quote.id)} className={link}>
                      {quote.number}
                    </Link>
                  ),
                },
              ]}
            />
          </Section>
          <Section title={t("quote.share")}>
            <LinkTools link={invoice.link} />
          </Section>
        </div>
      </div>

      {buttons && <ActionBar>{buttons}</ActionBar>}
      {windows}
    </>
  )
}
