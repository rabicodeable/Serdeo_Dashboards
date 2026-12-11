"use client"

import { type Campaign } from "@serdeo/contracts/marketing"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import {
  DialogBody,
  DialogFooter,
  DialogHandle,
  DialogTitle,
} from "@serdeo/ui/components/dialog"
import { toast } from "@serdeo/ui/components/toast"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { BarList } from "@serdeo/ui/patterns/bar-list"
import { DetailsList } from "@serdeo/ui/patterns/details-list"
import { useUi } from "@serdeo/ui/patterns/ui-provider"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { cancelCampaign } from "../api/marketing"

export function CampaignDetails({
  campaign: {
    id,
    name,
    status,
    channel,
    audience,
    date,
    message,
    results,
    promoCode,
    currency,
  },
  onDone,
}: {
  campaign: Campaign
  onDone: () => void
}) {
  const t = useTranslations("marketing")
  const { labels } = useUi()
  const can = useCan()
  const format = useFormat()
  const cache = useQueryClient()
  const stop = useAction({
    mutationFn: () => cancelCampaign(id),
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: ["campaigns"] })
      toast.success({ title: t("campaign.stopped") })
      onDone()
    },
  })

  return (
    <>
      <DialogHandle />
      <DialogBody>
        <DialogTitle>{name}</DialogTitle>
        <DetailsList
          items={[
            { label: t("columns.status"), value: t(`status.${status}`) },
            { label: t("columns.channel"), value: t(`channel.${channel}`) },
            { label: t("campaign.audience"), value: t(`audience.${audience}`) },
            { label: t("columns.date"), value: format.date(date) },
            { label: t("campaign.promoCode"), value: promoCode },
            {
              label: t("campaign.income"),
              value: results && format.money(results.income, currency),
            },
          ]}
        />
        {results && (
          <BarList
            format={format.number}
            items={(["sent", "opened", "bookings", "left"] as const).map(
              (key) => ({
                id: key,
                label: t(`columns.${key}`),
                value: results[key],
              }),
            )}
          />
        )}
        {[message.en, message.ar].filter(Boolean).map((text) => (
          <p
            key={text}
            dir="auto"
            className="rounded-xl bg-muted p-3.5 whitespace-pre-line"
          >
            {text}
          </p>
        ))}
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>
          {labels.close}
        </Button>
        {status === "scheduled" && can("marketing.manage") && (
          <ActionButton
            variant="destructive"
            pending={stop.isPending}
            onClick={() => stop.mutate()}
          >
            {t("campaign.stop")}
          </ActionButton>
        )}
      </DialogFooter>
    </>
  )
}
