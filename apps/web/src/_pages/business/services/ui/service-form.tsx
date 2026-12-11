"use client"

import {
  priceTypes,
  serviceInput,
  skills,
  type ServiceRecord,
} from "@serdeo/contracts/service"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { Controller, useWatch } from "react-hook-form"

import { currencyDecimals } from "@serdeo/i18n/format"
import { Button } from "@serdeo/ui/components/button"
import { Input } from "@serdeo/ui/components/input"
import { toast } from "@serdeo/ui/components/toast"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { SwitchRow } from "@serdeo/ui/patterns/switch-row"
import { saveRecord } from "@/shared/api"
import { useSession } from "@/shared/auth"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"

export function ServiceForm({
  service,
  onArchive,
  onDone,
}: {
  service?: ServiceRecord
  onArchive: (service: ServiceRecord) => void
  onDone: () => void
}) {
  const t = useTranslations("services")
  const { business } = useSession()
  const currency = business?.currency ?? "USD"
  const cache = useQueryClient()

  const form = useAppForm(serviceInput, {
    name: service?.name ?? { en: "", ar: "" },
    skill: service?.skill,
    priceType: service?.priceType ?? "fixed",
    price: service?.price,
    duration: service?.duration ?? 60,
    buffer: service?.buffer ?? 15,
    online: service?.online ?? true,
  })
  const { control, setValue } = form
  const priceType = useWatch({ control, name: "priceType" })

  const action = useFormAction(form, {
    send: (input) => saveRecord("services", input, service?.id),
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: ["services"] })
      toast.success({ title: t("form.saved") })
      onDone()
    },
  })

  return (
    <FormWindow
      title={t(service ? "form.edit" : "new")}
      description={t("form.text")}
      submitLabel={t("form.save")}
      action={action}
      onCancel={onDone}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField control={control} name="name.en" label={t("form.nameEn")}>
          {(field) => <Input dir="ltr" autoComplete="off" {...field} />}
        </FormField>
        <FormField
          control={control}
          name="name.ar"
          label={t("form.nameAr")}
          optional
        >
          {(field) => <Input dir="rtl" autoComplete="off" {...field} />}
        </FormField>
        <FormField control={control} name="skill" label={t("columns.skill")}>
          {({ value = "", ...field }) => (
            <SelectInput
              {...field}
              value={value}
              options={skills.map((skill) => ({
                value: skill,
                label: t(`skill.${skill}`),
              }))}
            />
          )}
        </FormField>
        <FormField
          control={control}
          name="priceType"
          label={t("form.priceType")}
        >
          {({ onChange, ...field }) => (
            <SelectInput
              {...field}
              onChange={(value) => {
                onChange(value)
                // Nothing to fill in when every price is quoted
                if (value === "quote") setValue("price", 0)
              }}
              options={priceTypes.map((type) => ({
                value: type,
                label: t(`priceType.${type}`),
              }))}
            />
          )}
        </FormField>
        {priceType !== "quote" && (
          <FormField control={control} name="price" label={t("columns.price")}>
            {(field) => (
              <AmountInput
                {...field}
                decimals={currencyDecimals(currency)}
                unit={currency}
              />
            )}
          </FormField>
        )}
        <FormField control={control} name="duration" label={t("form.duration")}>
          {(field) => <AmountInput {...field} decimals={0} />}
        </FormField>
        <FormField
          control={control}
          name="buffer"
          label={t("form.buffer")}
          description={t("form.bufferHelp")}
        >
          {(field) => <AmountInput {...field} decimals={0} />}
        </FormField>
      </div>
      <Controller
        control={control}
        name="online"
        render={({ field }) => (
          <SwitchRow
            title={t("columns.online")}
            text={t("form.onlineHelp")}
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />
      {service && (
        <div className="flex items-center justify-between gap-4 border-t pt-4">
          <p className="text-[0.8125rem] text-muted-foreground">
            {t(service.active ? "form.archiveHelp" : "form.restoreHelp")}
          </p>
          <Button variant="outline" onClick={() => onArchive(service)}>
            {t(service.active ? "form.archive" : "form.restore")}
          </Button>
        </div>
      )}
    </FormWindow>
  )
}
