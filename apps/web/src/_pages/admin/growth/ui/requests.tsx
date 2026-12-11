"use client"

import {
  requestKinds,
  requestViews,
  type Request,
} from "@serdeo/contracts/operations"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import {
  LeadsIcon,
  MarketingIcon,
  ShowIcon,
  SubscriptionIcon,
} from "@serdeo/ui/icons"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { StatusBadge, type Tone } from "@serdeo/ui/patterns/status-badge"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { FigureCards } from "@/shared/ui"
import { funnelQuery, requestsQuery } from "../api/requests"
import { requestParams } from "../model/params"
import { RequestForm } from "./request-form"

const tones: Record<Request["status"], Tone> = {
  new: "blue",
  contacted: "violet",
  booked: "amber",
  won: "green",
  lost: "neutral",
}

export function Requests() {
  const t = useTranslations("admin.growth")
  const tAdmin = useTranslations("admin")
  const format = useFormat()
  const [state, change] = useListState(requestParams)
  const requests = useQuery(requestsQuery(state))
  const { data } = useQuery(funnelQuery)
  const [open, setOpen] = useState<Request>()

  const rate = (part: number, whole: number) =>
    format.percent(whole ? Math.round((part / whole) * 10_000) : 0)
  const name = (request: Request) => (
    <button type="button" onClick={() => setOpen(request)} className={rowLink}>
      <bdi>{request.name}</bdi>
    </button>
  )
  const status = ({ status: value }: Request) => (
    <StatusBadge tone={tones[value]}>{t(`statuses.${value}`)}</StatusBadge>
  )

  const columns: Column<Request>[] = [
    {
      id: "name",
      header: t("name"),
      sortable: true,
      cell: (request) => (
        <>
          {name(request)}
          <span className="block text-[0.8125rem] text-muted-foreground">
            <bdi>{request.company}</bdi>
          </span>
        </>
      ),
    },
    {
      id: "country",
      header: t("country"),
      cell: ({ country }) => format.country(country),
    },
    { id: "kind", header: t("kind"), cell: ({ kind }) => t(`kinds.${kind}`) },
    { id: "status", header: t("status"), cell: status },
    {
      id: "created",
      header: t("created"),
      sortable: true,
      cell: ({ created }) => format.date(created),
    },
  ]

  return (
    <>
      <PageHeader title={t("title")} description={t("text")} />
      <FigureCards
        items={[
          {
            icon: ShowIcon,
            label: t("visits"),
            value: data && format.number(data.visits),
            note: tAdmin("last30"),
          },
          {
            icon: LeadsIcon,
            label: t("signUps"),
            value: data && format.number(data.signUps),
            note:
              data && t("ofVisits", { rate: rate(data.signUps, data.visits) }),
          },
          {
            icon: SubscriptionIcon,
            label: t("paying"),
            value: data && format.number(data.paying),
            note:
              data && t("ofSignUps", { rate: rate(data.paying, data.signUps) }),
          },
        ]}
      />
      <ListView
        query={requests}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: requestViews.map((view) => ({
            value: view,
            label: t(`views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "kind",
            label: t("kind"),
            values: state.kind,
            options: requestKinds.map((kind) => ({
              value: kind,
              label: t(`kinds.${kind}`),
            })),
          },
        ]}
        columns={columns}
        rowId={({ id }) => id}
        card={(request) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {name(request)}
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[request.company, format.country(request.country)]}
                />
              </p>
            </div>
            {status(request)}
          </div>
        )}
        empty={
          <StateMessage
            icon={MarketingIcon}
            title={t("empty")}
            description={t("emptyHelp")}
          />
        }
      />
      <Dialog open={!!open} onOpenChange={() => setOpen(undefined)}>
        <DialogContent className="sm:max-w-lg">
          {open && (
            <RequestForm request={open} onDone={() => setOpen(undefined)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
