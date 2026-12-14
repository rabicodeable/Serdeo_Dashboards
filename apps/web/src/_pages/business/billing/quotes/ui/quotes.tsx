"use client"

import {
  quoteStatuses,
  quoteViews,
  type Quote,
} from "@serdeo/contracts/billing"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import {
  AddIcon,
  ClockIcon,
  EditIcon,
  QuoteIcon,
  SendIcon,
  SuccessIcon,
} from "@serdeo/ui/icons"
import { Dots } from "@serdeo/ui/patterns/dots"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { quoteQueries, QuoteStatusBadge } from "@/entities/billing"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { routes } from "@/shared/routes"
import { LinkButton, SummaryCards } from "@/shared/ui"
import { quoteParams } from "../model/params"

const cards = [
  { id: "waiting", icon: SendIcon },
  { id: "changes", icon: EditIcon },
  { id: "approved", icon: SuccessIcon },
  { id: "expired", icon: ClockIcon },
] as const

export function Quotes() {
  const t = useTranslations("billing")
  const can = useCan()
  const format = useFormat()
  const [state, change] = useListState(quoteParams)
  const quotes = useQuery(quoteQueries.list(state))
  const summary = useQuery(quoteQueries.summary)

  const create = can("quote.manage") && (
    <LinkButton href={routes.newQuote}>
      <AddIcon className="size-5" />
      {t("quotes.new")}
    </LinkButton>
  )
  const money = ({ total, currency }: Quote) => (
    <span className="font-medium tabular-nums">
      {format.money(total, currency)}
    </span>
  )
  const badges = ({ status, depositDue }: Quote) => (
    <span className="inline-flex flex-col items-start gap-1">
      <QuoteStatusBadge status={status} />
      {depositDue && (
        <span className="text-[0.8125rem] text-amber-ink">
          {t("quotes.depositDue")}
        </span>
      )}
    </span>
  )

  const columns: Column<Quote>[] = [
    {
      id: "number",
      header: t("columns.quote"),
      sortable: true,
      cell: ({ id, number }) => (
        <Link href={routes.quote(id)} className={rowLink}>
          {number}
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
      id: "created",
      header: t("columns.created"),
      sortable: true,
      wide: true,
      cell: ({ created }) => format.date(created),
    },
    {
      id: "validUntil",
      header: t("columns.validUntil"),
      cell: ({ validUntil }) => format.date(validUntil),
    },
    { id: "status", header: t("columns.status"), cell: badges },
    {
      id: "total",
      header: t("columns.total"),
      sortable: true,
      align: "end",
      cell: money,
    },
  ]

  return (
    <>
      <PageHeader
        title={t("quotes.title")}
        actions={create && <div className="max-md:hidden">{create}</div>}
      />
      <SummaryCards
        query={summary}
        cards={cards.map(({ id, icon }) => ({
          id,
          icon,
          label: t(`quotes.figures.${id}`),
          note: (count) => t("quotes.count", { count }),
        }))}
      />
      <ListView
        query={quotes}
        state={state}
        onChange={change}
        views={{
          label: t("quotes.views.label"),
          options: quoteViews.map((view) => ({
            value: view,
            label: t(`quotes.views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "status",
            label: t("columns.status"),
            values: state.status,
            options: quoteStatuses.map((status) => ({
              value: status,
              label: t(`quoteStatus.${status}`),
            })),
          },
        ]}
        columns={columns}
        rowId={({ id }) => id}
        card={(quote) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link href={routes.quote(quote.id)} className={rowLink}>
                {quote.customer.name}
              </Link>
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots items={[quote.number, format.date(quote.validUntil)]} />
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              {money(quote)}
              {badges(quote)}
            </div>
          </div>
        )}
        empty={
          <StateMessage
            icon={QuoteIcon}
            title={t("quotes.empty")}
            description={t("quotes.emptyHelp")}
            action={create}
          />
        }
      />
      {create && <FloatingAction>{create}</FloatingAction>}
    </>
  )
}
