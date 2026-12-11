"use client"

import { campaignViews, type Campaign } from "@serdeo/contracts/marketing"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { AddIcon, MarketingIcon } from "@serdeo/ui/icons"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { StatusBadge, type Tone } from "@serdeo/ui/patterns/status-badge"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { campaignsQuery } from "../api/marketing"
import { campaignParams } from "../model/params"
import { CampaignDetails } from "./campaign-details"
import { CampaignForm } from "./campaign-form"
import { MarketingHeader } from "./marketing-header"

const tones: Record<Campaign["status"], Tone> = {
  draft: "neutral",
  scheduled: "blue",
  sent: "green",
  cancelled: "red",
}

export function Campaigns() {
  const t = useTranslations("marketing")
  const can = useCan()("marketing.manage")
  const format = useFormat()
  const [state, change] = useListState(campaignParams)
  const campaigns = useQuery(campaignsQuery(state))
  const [open, setOpen] = useState<Campaign | "new">()
  const close = () => setOpen(undefined)

  const create = can && (
    <Button onClick={() => setOpen("new")}>
      <AddIcon className="size-5" />
      {t("campaign.new")}
    </Button>
  )
  const name = (campaign: Campaign) => (
    <button type="button" onClick={() => setOpen(campaign)} className={rowLink}>
      {campaign.name}
    </button>
  )
  const badge = ({ status }: Campaign) => (
    <StatusBadge tone={tones[status]}>{t(`status.${status}`)}</StatusBadge>
  )
  const result = (
    { results }: Campaign,
    key: "sent" | "opened" | "bookings",
  ) => (results ? format.number(results[key]) : "–")

  const columns: Column<Campaign>[] = [
    { id: "name", header: t("columns.name"), sortable: true, cell: name },
    { id: "status", header: t("columns.status"), cell: badge },
    {
      id: "channel",
      header: t("columns.channel"),
      wide: true,
      cell: ({ channel }) => t(`channel.${channel}`),
    },
    {
      id: "date",
      header: t("columns.date"),
      sortable: true,
      cell: ({ date }) => format.date(date),
    },
    {
      id: "sent",
      header: t("columns.sent"),
      align: "end",
      cell: (campaign) => result(campaign, "sent"),
    },
    {
      id: "opened",
      header: t("columns.opened"),
      align: "end",
      wide: true,
      cell: (campaign) => result(campaign, "opened"),
    },
    {
      id: "bookings",
      header: t("columns.bookings"),
      align: "end",
      cell: (campaign) => result(campaign, "bookings"),
    },
  ]

  return (
    <>
      <MarketingHeader action={create} />
      <ListView
        query={campaigns}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: campaignViews.map((view) => ({
            value: view,
            label: view === "all" ? t("views.all") : t(`status.${view}`),
          })),
        }}
        searchPlaceholder={t("campaign.search")}
        columns={columns}
        rowId={({ id }) => id}
        card={(campaign) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {name(campaign)}
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[
                    t(`channel.${campaign.channel}`),
                    format.date(campaign.date),
                    campaign.results &&
                      t("campaign.bookings", {
                        count: campaign.results.bookings,
                      }),
                  ]}
                />
              </p>
            </div>
            {badge(campaign)}
          </div>
        )}
        empty={
          <StateMessage
            icon={MarketingIcon}
            title={t("campaign.empty")}
            description={t("campaign.emptyHelp")}
            action={create}
          />
        }
      />
      <Dialog open={!!open} onOpenChange={(next) => !next && close()}>
        <DialogContent className="sm:max-w-lg">
          {open === "new" || open?.status === "draft" ? (
            <CampaignForm
              campaign={open === "new" ? undefined : open}
              onDone={close}
            />
          ) : (
            open && <CampaignDetails campaign={open} onDone={close} />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
