"use client"

import { leadViews, type Lead } from "@serdeo/contracts/lead"
import { sources } from "@serdeo/contracts/source"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { AddIcon, LeadsIcon } from "@serdeo/ui/icons"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { StatusBadge, type Tone } from "@serdeo/ui/patterns/status-badge"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { leadsQuery } from "../api/leads"
import { leadParams } from "../model/params"
import { LeadForm } from "./lead-form"

const tones: Record<Lead["status"], Tone> = {
  new: "blue",
  contacted: "violet",
  quoted: "amber",
  won: "green",
  lost: "neutral",
}

export function Leads() {
  const t = useTranslations("leads")
  const tSource = useTranslations("jobs.source")
  const can = useCan()("lead.manage")
  const format = useFormat()
  const [state, change] = useListState(leadParams)
  const leads = useQuery(leadsQuery(state))
  const [open, setOpen] = useState<Lead | "new">()
  const today = format.today()

  const create = can && (
    <Button onClick={() => setOpen("new")}>
      <AddIcon className="size-5" />
      {t("new")}
    </Button>
  )
  const name = (lead: Lead) => (
    <span className="block max-w-80 min-w-0">
      <button
        type="button"
        disabled={!can}
        onClick={() => setOpen(lead)}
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
  const followUp = ({ followUp: day }: Lead) =>
    day ? (
      <span className={day <= today ? "font-medium text-[#8a4b00]" : undefined}>
        {format.date(day)}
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
    <>
      <PageHeader
        title={t("title")}
        description={t("text")}
        actions={create && <div className="max-md:hidden">{create}</div>}
      />
      <ListView
        query={leads}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: leadViews.map((view) => ({
            value: view,
            label: view === "open" ? t("views.open") : t(`status.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "source",
            label: t("columns.source"),
            values: state.source,
            options: sources.map((source) => ({
              value: source,
              label: tSource(source),
            })),
          },
        ]}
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
        empty={
          <StateMessage
            icon={LeadsIcon}
            title={t("empty")}
            description={t("emptyHelp")}
            action={create}
          />
        }
      />
      {create && <FloatingAction>{create}</FloatingAction>}

      <Dialog
        open={!!open}
        onOpenChange={(next) => !next && setOpen(undefined)}
      >
        <DialogContent className="sm:max-w-lg">
          {open && (
            <LeadForm
              lead={open === "new" ? undefined : open}
              onDone={() => setOpen(undefined)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
