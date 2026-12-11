"use client"

import { useLocale, useTranslations } from "next-intl"
import { useState } from "react"
import { type z } from "zod"

import { formatDate, formatMoney } from "@serdeo/i18n/format"
import { FieldGroup } from "@serdeo/ui/components/field"
import { Input } from "@serdeo/ui/components/input"
import { toIsoDate } from "@serdeo/ui/lib/iso-date"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { DateInput } from "@serdeo/ui/patterns/date-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { useAppForm } from "@/shared/form"
import { serviceIds, visitSchema } from "../model/visit-schema"

const samplePrice = 14900

export function VisitForm() {
  const t = useTranslations("gallery.form")
  const locale = useLocale()
  const [saved, setSaved] = useState<z.output<typeof visitSchema>>()
  const { control, handleSubmit, formState } = useAppForm(visitSchema, {
    customer: "",
    email: "",
    phone: "",
    service: "" as never,
    date: "",
  })

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(setSaved)(event)}
      className="flex flex-col gap-5"
    >
      <FieldGroup className="grid gap-5 sm:grid-cols-2">
        <FormField control={control} name="customer" label={t("customer")}>
          {(field) => <Input autoComplete="name" {...field} />}
        </FormField>
        <FormField control={control} name="email" label={t("email")}>
          {(field) => (
            <Input type="email" autoComplete="email" dir="auto" {...field} />
          )}
        </FormField>
        <FormField
          control={control}
          name="phone"
          label={t("phone")}
          description={t("phoneHint")}
        >
          {(field) => (
            <Input type="tel" autoComplete="tel" dir="auto" {...field} />
          )}
        </FormField>
        <FormField control={control} name="service" label={t("service")}>
          {(field) => (
            <SelectInput
              {...field}
              options={serviceIds.map((id) => ({
                value: id,
                label: t(`services.${id}`),
              }))}
            />
          )}
        </FormField>
        <FormField control={control} name="date" label={t("date")}>
          {(field) => <DateInput {...field} min={toIsoDate(new Date())} />}
        </FormField>
      </FieldGroup>

      <ActionButton
        type="submit"
        pending={formState.isSubmitting}
        className="self-start"
      >
        {t("submit")}
      </ActionButton>

      <p role="status" className="text-muted-foreground empty:hidden">
        {saved &&
          t("saved", {
            name: saved.customer,
            date: formatDate(saved.date, locale),
            price: formatMoney(samplePrice, "USD", locale),
          })}
      </p>
    </form>
  )
}
