"use client"

import { leadInput, leadStatuses, type Lead } from "@serdeo/contracts/lead"
import { sources } from "@serdeo/contracts/source"
import { type Route } from "next"
import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"

import { currencyDecimals } from "@serdeo/i18n/format"
import { Input } from "@serdeo/ui/components/input"
import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { CustomersIcon } from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { DateInput } from "@serdeo/ui/patterns/date-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { saveRecord } from "@/shared/api"
import { useSession } from "@/shared/auth"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { ContactButtons, LinkButton } from "@/shared/ui"
import { useRefreshLeads } from "../api/leads"
import { LostReasonInput } from "./lost-reason"
import { type LeadActions } from "./use-lead-actions"

export function LeadForm({
  lead,
  actions,
  onDone,
}: {
  lead?: Lead
  actions: LeadActions
  onDone: () => void
}) {
  const t = useTranslations("leads")
  const tSource = useTranslations("jobs.source")
  const format = useFormat()
  const refresh = useRefreshLeads()
  const { business } = useSession()
  const currency = business?.currency ?? "USD"

  const form = useAppForm(leadInput, {
    name: lead?.name ?? "",
    phone: lead?.phone ?? "",
    email: lead?.email ?? "",
    need: lead?.need ?? "",
    source: lead?.source ?? "manual",
    status: lead?.status ?? "new",
    value: lead?.value ?? 0,
    followUp: lead?.followUp ?? "",
    followUpNote: lead?.followUpNote ?? "",
    lostReason: lead?.lostReason ?? "",
  })
  const { control } = form
  const status = useWatch({ control, name: "status" })
  const followUp = useWatch({ control, name: "followUp" })

  const action = useFormAction(form, {
    send: (input) => saveRecord("leads", input, lead?.id),
    onSuccess: (_, { name }) => {
      void refresh()
      toast.success({ title: t("form.saved", { name }) })
      onDone()
    },
  })

  return (
    <FormWindow
      title={lead?.name ?? t("new")}
      description={lead ? undefined : t("form.text")}
      submitLabel={t("form.save")}
      action={action}
      onCancel={onDone}
    >
      {lead && (
        <div className="flex flex-col gap-2">
          <ContactButtons phone={lead.phone} />
          {lead.customerId ? (
            <LinkButton
              href={routes.customer(lead.customerId) as Route}
              variant="outline"
            >
              <CustomersIcon />
              {t("form.openCustomer")}
            </LinkButton>
          ) : (
            actions.allowed.quote && (
              <ActionButton
                variant="outline"
                pending={actions.busy === lead.id}
                onClick={() => actions.convert(lead, "quote")}
              >
                <CustomersIcon />
                {t("form.convert")}
              </ActionButton>
            )
          )}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField control={control} name="status" label={t("columns.status")}>
          {(field) => (
            <SelectInput
              {...field}
              options={leadStatuses.map((value) => ({
                value,
                label: t(`status.${value}`),
              }))}
            />
          )}
        </FormField>
        <FormField
          control={control}
          name="followUp"
          label={t("columns.followUp")}
          optional
        >
          {(field) => <DateInput {...field} min={format.today()} />}
        </FormField>
      </div>
      {status === "lost" && (
        <FormField
          control={control}
          name="lostReason"
          label={t("form.lostReason")}
        >
          {(field) => <LostReasonInput {...field} />}
        </FormField>
      )}
      {followUp && status !== "won" && status !== "lost" && (
        <FormField
          control={control}
          name="followUpNote"
          label={t("form.followUpNote")}
          optional
        >
          {(field) => (
            <Input
              autoComplete="off"
              dir="auto"
              placeholder={t("form.followUpNoteHint")}
              {...field}
            />
          )}
        </FormField>
      )}
      <FormField control={control} name="need" label={t("form.need")}>
        {(field) => <Textarea dir="auto" {...field} />}
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField control={control} name="name" label={t("form.name")}>
          {(field) => <Input autoComplete="off" {...field} />}
        </FormField>
        <FormField control={control} name="phone" label={t("form.phone")}>
          {(field) => (
            <Input type="tel" dir="ltr" autoComplete="off" {...field} />
          )}
        </FormField>
        <FormField
          control={control}
          name="email"
          label={t("form.email")}
          optional
        >
          {(field) => (
            <Input type="email" dir="ltr" autoComplete="off" {...field} />
          )}
        </FormField>
        <FormField control={control} name="source" label={t("columns.source")}>
          {(field) => (
            <SelectInput
              {...field}
              options={sources.map((value) => ({
                value,
                label: tSource(value),
              }))}
            />
          )}
        </FormField>
        <FormField control={control} name="value" label={t("form.value")}>
          {(field) => (
            <AmountInput
              {...field}
              decimals={currencyDecimals(currency)}
              unit={currency}
            />
          )}
        </FormField>
      </div>
    </FormWindow>
  )
}
