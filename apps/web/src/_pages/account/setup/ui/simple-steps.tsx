"use client"

import {
  marketIds,
  markets,
  trades,
  type businessStep,
} from "@serdeo/contracts/setup"
import { useTranslations } from "next-intl"
import { useWatch, type Control } from "react-hook-form"
import { type z } from "zod"

import { Input } from "@serdeo/ui/components/input"
import { Textarea } from "@serdeo/ui/components/textarea"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { MultiChips } from "@serdeo/ui/patterns/multi-chips"
import { Notice } from "@serdeo/ui/patterns/notice"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { useFormat } from "@/shared/format"
import { WeekHoursInput } from "@/shared/schedule"
import { StepForm, type StepProps } from "./step-form"

export function BusinessStep({ setup, ...props }: StepProps) {
  const t = useTranslations("setup.business")
  const tTrade = useTranslations("setup.trades")
  const format = useFormat()

  return (
    <StepForm step="business" values={setup.business} {...props}>
      {({ control }) => (
        <>
          <FormField control={control} name="name" label={t("name")}>
            {(field) => <Input autoComplete="organization" {...field} />}
          </FormField>
          <FormField
            control={control}
            name="trades"
            label={t("trades")}
            description={t("tradesHelp")}
          >
            {({ value, onChange }) => (
              <MultiChips
                options={trades.map((trade) => ({
                  value: trade,
                  label: tTrade(trade),
                }))}
                value={value}
                onChange={onChange}
              />
            )}
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField control={control} name="country" label={t("country")}>
              {(field) => (
                <SelectInput
                  {...field}
                  options={marketIds.map((id) => ({
                    value: id,
                    label: format.country(id),
                  }))}
                />
              )}
            </FormField>
            <FormField control={control} name="city" label={t("city")}>
              {(field) => <Input autoComplete="address-level2" {...field} />}
            </FormField>
          </div>
          <Currency control={control} />
        </>
      )}
    </StepForm>
  )
}

function Currency({
  control,
}: {
  control: Control<z.input<typeof businessStep>>
}) {
  const t = useTranslations("setup.business")
  const country = useWatch({ control, name: "country" })
  return (
    <Notice tone="info">{t("currency", { currency: markets[country] })}</Notice>
  )
}

export function HoursStep({ setup, ...props }: StepProps) {
  const t = useTranslations("setup.hours")

  return (
    <StepForm step="hours" values={{ hours: setup.hours }} {...props}>
      {({ control }) => (
        <FormField control={control} name="hours" label={t("week")}>
          {({ id, value, onChange }) => (
            <WeekHoursInput id={id} value={value} onChange={onChange} />
          )}
        </FormField>
      )}
    </StepForm>
  )
}

export function AreasStep({ setup, ...props }: StepProps) {
  const t = useTranslations("setup.areas")

  return (
    <StepForm step="areas" values={{ areas: setup.areas }} {...props}>
      {({ control }) => (
        <FormField
          control={control}
          name="areas"
          label={t("areas")}
          description={t("areasHelp")}
          optional
        >
          {(field) => <Textarea rows={4} {...field} />}
        </FormField>
      )}
    </StepForm>
  )
}
