"use client"

import {
  ticketPriorities,
  ticketTopics,
  ticketViews,
  type Ticket,
} from "@serdeo/contracts/ticket"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { HelpIcon } from "@serdeo/ui/icons"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { ticketQueries, TicketStatusBadge } from "@/entities/ticket"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { routes } from "@/shared/routes"
import { supportParams } from "../model/params"
import { PriorityBadge } from "./priority-badge"

export function Support() {
  const t = useTranslations("admin.support")
  const tTicket = useTranslations("tickets")
  const format = useFormat()
  const [state, change] = useListState(supportParams)
  const tickets = useQuery(ticketQueries("platform/tickets").list(state))

  const subject = (ticket: Ticket) => (
    <Link href={routes.ticket(ticket.id)} className={rowLink}>
      <bdi>{ticket.subject}</bdi>
    </Link>
  )
  const priority = ({ priority: value }: Ticket) =>
    value && <PriorityBadge priority={value} />

  const columns: Column<Ticket>[] = [
    {
      id: "subject",
      header: tTicket("columns.subject"),
      sortable: true,
      cell: (ticket) => (
        <>
          {subject(ticket)}
          <span className="block text-[0.8125rem] text-muted-foreground">
            <bdi>{ticket.business.name}</bdi>
          </span>
        </>
      ),
    },
    {
      id: "topic",
      header: tTicket("columns.topic"),
      wide: true,
      cell: ({ topic }) => tTicket(`topic.${topic}`),
    },
    { id: "priority", header: t("priority"), cell: priority },
    {
      id: "status",
      header: tTicket("columns.status"),
      cell: ({ status }) => <TicketStatusBadge status={status} />,
    },
    {
      id: "assignee",
      header: t("assignee"),
      wide: true,
      cell: ({ assignee }) => assignee || t("nobody"),
    },
    {
      id: "updated",
      header: tTicket("columns.updated"),
      sortable: true,
      cell: ({ updated }) => format.moment(updated),
    },
  ]

  return (
    <>
      <PageHeader title={t("title")} description={t("text")} />
      <ListView
        query={tickets}
        state={state}
        onChange={change}
        views={{
          label: tTicket("views.label"),
          options: ticketViews.map((view) => ({
            value: view,
            label:
              view === "all" ? tTicket("views.all") : tTicket(`status.${view}`),
          })),
        }}
        searchPlaceholder={tTicket("search")}
        filters={[
          {
            id: "priority",
            label: t("priority"),
            values: state.priority,
            options: ticketPriorities.map((value) => ({
              value,
              label: t(`priorities.${value}`),
            })),
          },
          {
            id: "topic",
            label: tTicket("columns.topic"),
            values: state.topic,
            options: ticketTopics.map((value) => ({
              value,
              label: tTicket(`topic.${value}`),
            })),
          },
        ]}
        columns={columns}
        rowId={({ id }) => id}
        card={(ticket) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {subject(ticket)}
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[ticket.business.name, format.moment(ticket.updated)]}
                />
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              {priority(ticket)}
              <TicketStatusBadge status={ticket.status} />
            </div>
          </div>
        )}
        empty={
          <StateMessage
            icon={HelpIcon}
            title={t("empty")}
            description={t("emptyHelp")}
          />
        }
      />
    </>
  )
}
