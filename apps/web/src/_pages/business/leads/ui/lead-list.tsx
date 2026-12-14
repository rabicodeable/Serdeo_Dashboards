"use client"

import { leadViews, type Lead } from "@serdeo/contracts/lead"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { type ReactNode } from "react"

import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { useFormat } from "@/shared/format"
import { ListView, type Filter, type ListSearch } from "@/shared/list"
import { leadsQuery } from "../api/leads"
import { tones } from "../model/status"
import { type LeadActions } from "./use-lead-actions"

/** Every lead with pages, sorting and views such as "Follow up now". */
export function LeadList({
  state,
  onChange,
  filters,
  actions,
  empty,
}: {
  state: ListSearch
  onChange: (patch: Record<string, unknown>) => void
  filters: Filter[]
  actions: LeadActions
  empty: ReactNode
}) {
  const t = useTranslations("leads")
  const tSource = useTranslations("jobs.source")
  const format = useFormat()
  const leads = useQuery(leadsQuery(state))
  const today = format.today()

  const name = (lead: Lead) => (
    <span className="block max-w-80 min-w-0">
      <button
        type="button"
        disabled={!actions.allowed.manage}
        onClick={() => actions.open(lead)}
        className={rowLink}
      >
        {lead.name}
      </button>
      <span className="block truncate text-[0.8125rem] text-muted-foreground">
        <bdi>{lead.need}</bdi>
      </span>
    </span>
  )
  const badge = ({ status }: Lead) => (
    <StatusBadge tone={tones[status]}>{t(`status.${status}`)}</StatusBadge>
  )
  const followUp = ({ followUp: day, followUpNote }: Lead) =>
    day ? (
      <span className="block max-w-56">
        <span
          className={day <= today ? "font-medium text-amber-ink" : undefined}
        >
          {format.date(day)}
        </span>
        {followUpNote && (
          <span className="block truncate text-[0.8125rem] text-muted-foreground">
            <bdi>{followUpNote}</bdi>
          </span>
        )}
      </span>
    ) : (
      "–"
    )

  const columns: Column<Lead>[] = [
    { id: "name", header: t("columns.name"), sortable: true, cell: name },
    { id: "status", header: t("columns.status"), cell: badge },
    {
      id: "source",
      header: t("columns.source"),
      wide: true,
      cell: ({ source }) => tSource(source),
    },
    {
      id: "created",
      header: t("columns.created"),
      sortable: true,
      wide: true,
      cell: ({ created }) => format.date(created),
    },
    {
      id: "followUp",
      header: t("columns.followUp"),
      sortable: true,
      cell: followUp,
    },
    {
      id: "value",
      header: t("columns.value"),
      sortable: true,
      align: "end",
      cell: ({ value, currency }) => (
        <span className="font-medium tabular-nums">
          {format.money(value, currency)}
        </span>
      ),
    },
  ]

  return (
    <ListView
      query={leads}
      state={state}
      onChange={onChange}
      views={{
        label: t("views.label"),
        options: leadViews.map((view) => ({
          value: view,
          label:
            view === "open" || view === "due"
              ? t(`views.${view}`)
              : t(`status.${view}`),
        })),
      }}
      searchPlaceholder={t("search")}
      filters={filters}
      columns={columns}
      rowId={({ id }) => id}
      card={(lead) => (
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {name(lead)}
            <p className="text-[0.8125rem] text-muted-foreground">
              <Dots
                items={[
                  format.money(lead.value, lead.currency),
                  tSource(lead.source),
                ]}
              />
            </p>
          </div>
          {badge(lead)}
        </div>
      )}
      empty={empty}
    />
  )
}
