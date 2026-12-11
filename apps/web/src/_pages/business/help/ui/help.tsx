"use client"

import { ticketViews, type Ticket } from "@serdeo/contracts/ticket"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { AddIcon, HelpIcon } from "@serdeo/ui/icons"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { ticketQueries, TicketStatusBadge } from "@/entities/ticket"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { routes } from "@/shared/routes"
import { helpParams } from "../model/params"
import { QuestionForm } from "./question-form"

export function Help() {
  const t = useTranslations("tickets")
  const format = useFormat()
  const [state, change] = useListState(helpParams)
  const tickets = useQuery(ticketQueries("tickets").list(state))
  const [asking, setAsking] = useState(false)

  const ask = (
    <Button onClick={() => setAsking(true)}>
      <AddIcon className="size-5" />
      {t("help.ask")}
    </Button>
  )
  const subject = (ticket: Ticket) => (
    <Link href={routes.question(ticket.id)} className={rowLink}>
      <bdi>{ticket.subject}</bdi>
    </Link>
  )

  const columns: Column<Ticket>[] = [
    {
      id: "subject",
      header: t("columns.subject"),
      sortable: true,
      cell: subject,
    },
    {
      id: "topic",
      header: t("columns.topic"),
      cell: ({ topic }) => t(`topic.${topic}`),
    },
    {
      id: "status",
      header: t("columns.status"),
      cell: ({ status }) => <TicketStatusBadge status={status} />,
    },
    {
      id: "updated",
      header: t("columns.updated"),
      sortable: true,
      cell: ({ updated }) => format.moment(updated),
    },
  ]

  return (
    <>
      <PageHeader
        title={t("help.title")}
        description={t("help.text")}
        actions={<div className="max-md:hidden">{ask}</div>}
      />
      <ListView
        query={tickets}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: ticketViews.map((view) => ({
            value: view,
            label: view === "all" ? t("views.all") : t(`status.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        columns={columns}
        rowId={({ id }) => id}
        card={(ticket) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {subject(ticket)}
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[
                    t(`topic.${ticket.topic}`),
                    format.moment(ticket.updated),
                  ]}
                />
              </p>
            </div>
            <TicketStatusBadge status={ticket.status} />
          </div>
        )}
        empty={
          <StateMessage
            icon={HelpIcon}
            title={t("help.empty")}
            description={t("help.emptyHelp")}
            action={ask}
          />
        }
      />
      <FloatingAction>{ask}</FloatingAction>
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent className="sm:max-w-lg">
          <QuestionForm onDone={() => setAsking(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}
