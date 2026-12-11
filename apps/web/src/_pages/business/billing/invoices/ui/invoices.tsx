"use client"

import {
  invoiceStatuses,
  invoiceViews,
  type Invoice,
} from "@serdeo/contracts/billing"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import {
  AddIcon,
  EditIcon,
  InvoiceIcon,
  PaymentIcon,
  WarningIcon,
} from "@serdeo/ui/icons"
import { Dots } from "@serdeo/ui/patterns/dots"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { invoiceQueries, InvoiceStatusBadge } from "@/entities/billing"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { routes } from "@/shared/routes"
import { LinkButton, SummaryCards } from "@/shared/ui"
import { invoiceParams } from "../model/params"

const cards = [
  { id: "unpaid", icon: PaymentIcon },
  { id: "overdue", icon: WarningIcon },
  { id: "issued", icon: InvoiceIcon },
  { id: "draft", icon: EditIcon },
] as const

export function Invoices() {
  const t = useTranslations("billing")
  const can = useCan()
  const format = useFormat()
  const [state, change] = useListState(invoiceParams)
  const invoices = useQuery(invoiceQueries.list(state))
  const summary = useQuery(invoiceQueries.summary)

  const create = can("invoice.manage") && (
    <LinkButton href={routes.newInvoice}>
      <AddIcon className="size-5" />
      {t("invoices.new")}
    </LinkButton>
  )
  const day = (date: string | null) => (date ? format.date(date) : "–")

  const columns: Column<Invoice>[] = [
    {
      id: "number",
      header: t("columns.invoice"),
      sortable: true,
      cell: ({ id, number }) => (
        <Link href={routes.invoice(id)} className={rowLink}>
          {number || t("paper.draft")}
        </Link>
      ),
    },
    {
      id: "customer",
      header: t("columns.customer"),
      sortable: true,
      cell: ({ customer }) => customer.name,
    },
    {
      id: "issued",
      header: t("columns.issued"),
      wide: true,
      cell: ({ issued }) => day(issued),
    },
    {
      id: "due",
      header: t("columns.due"),
      sortable: true,
      cell: ({ due }) => day(due),
    },
    {
      id: "status",
      header: t("columns.status"),
      cell: ({ status }) => <InvoiceStatusBadge status={status} />,
    },
    {
      id: "total",
      header: t("columns.total"),
      sortable: true,
      align: "end",
      cell: ({ total, currency }) => (
        <span className="tabular-nums">{format.money(total, currency)}</span>
      ),
    },
    {
      id: "balance",
      header: t("columns.balance"),
      sortable: true,
      align: "end",
      cell: ({ balance, currency }) => (
        <span
          className={
            balance
              ? "font-semibold tabular-nums"
              : "text-muted-foreground tabular-nums"
          }
        >
          {format.money(balance, currency)}
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t("invoices.title")}
        actions={create && <div className="max-md:hidden">{create}</div>}
      />
      <SummaryCards
        query={summary}
        cards={cards.map(({ id, icon }) => ({
          id,
          icon,
          label: t(`invoices.figures.${id}`),
          note: (count) => t("invoices.count", { count }),
        }))}
      />
      <ListView
        query={invoices}
        state={state}
        onChange={change}
        views={{
          label: t("invoices.views.label"),
          options: invoiceViews.map((view) => ({
            value: view,
            label: t(`invoices.views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "status",
            label: t("columns.status"),
            values: state.status,
            options: invoiceStatuses.map((status) => ({
              value: status,
              label: t(`invoiceStatus.${status}`),
            })),
          },
        ]}
        columns={columns}
        rowId={({ id }) => id}
        card={(invoice) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link href={routes.invoice(invoice.id)} className={rowLink}>
                {invoice.customer.name}
              </Link>
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[
                    invoice.number || t("paper.draft"),
                    invoice.due && format.date(invoice.due),
                  ]}
                />
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="font-medium tabular-nums">
                {format.money(
                  invoice.balance || invoice.total,
                  invoice.currency,
                )}
              </span>
              <InvoiceStatusBadge status={invoice.status} />
            </div>
          </div>
        )}
        empty={
          <StateMessage
            icon={InvoiceIcon}
            title={t("invoices.empty")}
            description={t("invoices.emptyHelp")}
            action={create}
          />
        }
      />
      {create && <FloatingAction>{create}</FloatingAction>}
    </>
  )
}
