"use client"

import {
  paymentMethods,
  paymentViews,
  type Payment,
} from "@serdeo/contracts/billing"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import {
  ErrorIcon,
  MoneyIcon,
  PaymentIcon,
  SuccessIcon,
} from "@serdeo/ui/icons"
import { Dots } from "@serdeo/ui/patterns/dots"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { paymentQueries, PaymentStatusBadge } from "@/entities/billing"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { routes } from "@/shared/routes"
import { SummaryCards } from "@/shared/ui"
import { paymentParams } from "../model/params"

const cards = [
  { id: "received", icon: SuccessIcon },
  { id: "card", icon: PaymentIcon },
  { id: "manual", icon: MoneyIcon },
  { id: "failed", icon: ErrorIcon },
] as const

export function Payments() {
  const t = useTranslations("billing")
  const format = useFormat()
  const [state, change] = useListState(paymentParams)
  const payments = useQuery(paymentQueries.list(state))
  const summary = useQuery(paymentQueries.summary)

  const amount = ({ amount: full, refunded, currency }: Payment) => (
    <span className="tabular-nums">
      <span className="font-medium">{format.money(full, currency)}</span>
      {refunded > 0 && (
        <span className="block text-[0.8125rem] text-muted-foreground">
          {t("payments.returned", { amount: format.money(refunded, currency) })}
        </span>
      )}
    </span>
  )
  const numberOf = ({ invoice }: Payment) => invoice.number || t("paper.draft")

  const columns: Column<Payment>[] = [
    {
      id: "customer",
      header: t("columns.customer"),
      sortable: true,
      cell: ({ customer, invoice }) => (
        <Link href={routes.invoice(invoice.id)} className={rowLink}>
          {customer.name}
        </Link>
      ),
    },
    { id: "invoice", header: t("columns.invoice"), cell: numberOf },
    {
      id: "date",
      header: t("columns.date"),
      sortable: true,
      cell: ({ date }) => format.date(date),
    },
    {
      id: "method",
      header: t("columns.method"),
      cell: ({ method }) => t(`method.${method}`),
    },
    {
      id: "status",
      header: t("columns.status"),
      cell: ({ status }) => <PaymentStatusBadge status={status} />,
    },
    {
      id: "amount",
      header: t("columns.amount"),
      sortable: true,
      align: "end",
      cell: amount,
    },
  ]

  return (
    <>
      <PageHeader
        title={t("payments.title")}
        description={t("payments.text")}
      />
      <SummaryCards
        query={summary}
        cards={cards.map(({ id, icon }) => ({
          id,
          icon,
          label: t(`payments.figures.${id}`),
          note: (count) => t("payments.count", { count }),
        }))}
      />
      <ListView
        query={payments}
        state={state}
        onChange={change}
        views={{
          label: t("payments.views.label"),
          options: paymentViews.map((view) => ({
            value: view,
            label: t(`payments.views.${view}`),
          })),
        }}
        searchPlaceholder={t("payments.search")}
        filters={[
          {
            id: "method",
            label: t("columns.method"),
            values: state.method,
            options: paymentMethods.map((method) => ({
              value: method,
              label: t(`method.${method}`),
            })),
          },
        ]}
        columns={columns}
        rowId={({ id }) => id}
        card={(payment) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                href={routes.invoice(payment.invoice.id)}
                className={rowLink}
              >
                {payment.customer.name}
              </Link>
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[
                    format.date(payment.date),
                    t(`method.${payment.method}`),
                  ]}
                />
              </p>
            </div>
            <div className="flex flex-col items-end gap-1 text-end">
              {amount(payment)}
              <PaymentStatusBadge status={payment.status} />
            </div>
          </div>
        )}
        empty={
          <StateMessage
            icon={PaymentIcon}
            title={t("payments.empty")}
            description={t("payments.emptyHelp")}
          />
        }
      />
    </>
  )
}
