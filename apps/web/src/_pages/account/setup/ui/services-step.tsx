"use client"

import { cn } from "cn"
import { priceTypes } from "@serdeo/contracts/service"
import { type Setup } from "@serdeo/contracts/setup"
import { useTranslations } from "next-intl"
import { useFieldArray, useWatch } from "react-hook-form"

import { currencyDecimals } from "@serdeo/i18n/format"
import { Button } from "@serdeo/ui/components/button"
import { Input } from "@serdeo/ui/components/input"
import { AddIcon, DeleteIcon } from "@serdeo/ui/icons"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { IconButton } from "@serdeo/ui/patterns/icon-button"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { useFormat } from "@/shared/format"
import { StepForm, type StepProps } from "./step-form"

const durations = [15, 30, 45, 60, 90, 120, 180, 240, 300, 360, 480, 720]

const blank = {
  template: "",
  name: "",
  duration: 60,
  priceType: "fixed",
} as const

export function ServicesStep({ setup, ...props }: StepProps) {
  const format = useFormat()
  // Saved services come back as they were. A first visit starts from the trades chosen
  const suggested = setup.templates
    .filter(({ trade }) => setup.business.trades.includes(trade))
    .slice(0, 12)
    .map(({ id, name, duration, priceType }) => ({
      template: id,
      name: format.name(name),
      duration,
      priceType,
      // A price on request has no amount. Every other price is for the owner to fill in
      ...(priceType === "quote" && { price: 0 }),
    }))
  const services = setup.services.length
    ? setup.services
    : suggested.length
      ? suggested
      : [blank]

  return (
    <StepForm step="services" values={{ services }} {...props}>
      {(form) => <ServiceRows form={form} setup={setup} />}
    </StepForm>
  )
}

function ServiceRows({
  form: { control, setValue },
  setup,
}: {
  form: Parameters<Parameters<typeof StepForm<"services">>[0]["children"]>[0]
  setup: Setup
}) {
  const t = useTranslations("setup.services")
  const tPrice = useTranslations("services.priceType")
  const { fields, append, remove } = useFieldArray({
    control,
    name: "services",
  })
  const rows = useWatch({ control, name: "services" })

  return (
    <>
      <ul className="flex flex-col gap-5">
        {fields.map(({ id }, index) => (
          <li
            key={id}
            className={cn(
              "grid grid-cols-2 gap-3 border-b pb-5 last:border-b-0 sm:grid-cols-[1fr_7rem_9rem_8rem_auto] sm:border-b-0 sm:pb-0",
              index > 0 && "sm:[&_[data-slot=field-label]]:sr-only",
            )}
          >
            <div className="flex items-start gap-1 max-sm:col-span-2">
              <div className="min-w-0 flex-1">
                <FormField
                  control={control}
                  name={`services.${index}.name`}
                  label={t("name")}
                >
                  {(field) => <Input autoComplete="off" {...field} />}
                </FormField>
              </div>
              <div className="pt-7 sm:hidden">
                <IconButton
                  icon={DeleteIcon}
                  label={t("remove")}
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                />
              </div>
            </div>
            <FormField
              control={control}
              name={`services.${index}.duration`}
              label={t("duration")}
            >
              {({ value, onChange, ...field }) => (
                <SelectInput
                  {...field}
                  value={String(value)}
                  onChange={(next) => onChange(Number(next))}
                  options={durations.map((minutes) => ({
                    value: String(minutes),
                    label: t("minutes", { count: minutes }),
                  }))}
                />
              )}
            </FormField>
            <FormField
              control={control}
              name={`services.${index}.priceType`}
              label={t("priceType")}
            >
              {({ onChange, ...field }) => (
                <SelectInput
                  {...field}
                  onChange={(type) => {
                    onChange(type)
                    if (type === "quote") {
                      setValue(`services.${index}.price`, 0, {
                        shouldValidate: true,
                      })
                    }
                  }}
                  options={priceTypes.map((type) => ({
                    value: type,
                    label: tPrice(type),
                  }))}
                />
              )}
            </FormField>
            <FormField
              control={control}
              name={`services.${index}.price`}
              label={t("price")}
            >
              {(field) => (
                <AmountInput
                  {...field}
                  disabled={rows[index]?.priceType === "quote"}
                  decimals={currencyDecimals(setup.currency)}
                  unit={setup.currency}
                />
              )}
            </FormField>
            <div className={cn("max-sm:hidden", index ? "" : "pt-7")}>
              <IconButton
                icon={DeleteIcon}
                label={t("remove")}
                disabled={fields.length === 1}
                onClick={() => remove(index)}
              />
            </div>
          </li>
        ))}
      </ul>
      <Button
        variant="outline"
        className="self-start"
        disabled={fields.length >= 30}
        onClick={() => append({ ...blank, price: 0 })}
      >
        <AddIcon />
        {t("add")}
      </Button>
    </>
  )
}
