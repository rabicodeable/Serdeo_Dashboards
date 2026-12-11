"use client"

import {
  audiences,
  campaignChannels,
  campaignInput,
  sendTimes,
  type Campaign,
} from "@serdeo/contracts/marketing"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"

import { addDays } from "@serdeo/i18n/format"
import { Input } from "@serdeo/ui/components/input"
import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { DateInput } from "@serdeo/ui/patterns/date-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { Notice } from "@serdeo/ui/patterns/notice"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { saveRecord } from "@/shared/api"
import { useFeature } from "@/shared/auth"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"
import { audienceQuery } from "../api/marketing"

/** The last button names the number of people, so nobody sends by mistake. */
export function CampaignForm({
  campaign,
  onDone,
}: {
  campaign?: Campaign
  onDone: () => void
}) {
  const t = useTranslations("marketing")
  const has = useFeature()
  const format = useFormat()
  const cache = useQueryClient()

  const form = useAppForm(campaignInput, {
    name: campaign?.name ?? "",
    channel: campaign?.channel ?? "email",
    audience: campaign?.audience ?? "all",
    message: campaign?.message ?? { en: "", ar: "" },
    promoCode: campaign?.promoCode ?? "",
    when: "now" as const,
    date: "",
  })
  const { control } = form
  const [channel, audience] = useWatch({
    control,
    name: ["channel", "audience"],
  })
  const when = useWatch({ control, name: "when" })
  const size = useQuery(audienceQuery({ channel, audience }))
  const reached = size.data?.reached ?? 0

  const action = useFormAction(form, {
    send: (input) => saveRecord("campaigns", input, campaign?.id),
    onSuccess: (_, input) => {
      void cache.invalidateQueries({ queryKey: ["campaigns"] })
      toast.success({ title: t(`campaign.done.${input.when}`) })
      onDone()
    },
  })

  return (
    <FormWindow
      title={t(campaign ? "campaign.edit" : "campaign.new")}
      description={t("campaign.formText")}
      submitLabel={t(`campaign.submit.${when}`, { count: reached })}
      action={action}
      onCancel={onDone}
    >
      <FormField
        control={control}
        name="name"
        label={t("columns.name")}
        description={t("campaign.nameHelp")}
      >
        {(field) => <Input autoComplete="off" {...field} />}
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={control}
          name="channel"
          label={t("columns.channel")}
        >
          {(field) => (
            <SelectInput
              {...field}
              options={campaignChannels
                .filter(
                  (value) => value === "email" || has("whatsapp-campaigns"),
                )
                .map((value) => ({ value, label: t(`channel.${value}`) }))}
            />
          )}
        </FormField>
        <FormField
          control={control}
          name="audience"
          label={t("campaign.audience")}
        >
          {(field) => (
            <SelectInput
              {...field}
              options={audiences.map((value) => ({
                value,
                label: t(`audience.${value}`),
              }))}
            />
          )}
        </FormField>
      </div>
      {size.data && (
        <Notice tone={reached ? "info" : "warning"}>
          {t("campaign.reach", {
            reached,
            leftOut: size.data.leftOut,
          })}
        </Notice>
      )}
      <FormField
        control={control}
        name="message.en"
        label={t("campaign.messageEn")}
      >
        {(field) => <Textarea dir="ltr" {...field} />}
      </FormField>
      <FormField
        control={control}
        name="message.ar"
        label={t("campaign.messageAr")}
        description={t("campaign.messageArHelp")}
        optional
      >
        {(field) => <Textarea dir="rtl" {...field} />}
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={control}
          name="promoCode"
          label={t("campaign.promoCode")}
          optional
        >
          {(field) => <Input dir="ltr" autoComplete="off" {...field} />}
        </FormField>
        <FormField control={control} name="when" label={t("campaign.when")}>
          {(field) => (
            <SelectInput
              {...field}
              options={sendTimes.map((value) => ({
                value,
                label: t(`when.${value}`),
              }))}
            />
          )}
        </FormField>
        {when === "later" && (
          <FormField control={control} name="date" label={t("columns.date")}>
            {(field) => (
              <DateInput {...field} min={addDays(format.today(), 1)} />
            )}
          </FormField>
        )}
      </div>
    </FormWindow>
  )
}
