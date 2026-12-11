"use client"

import { plans } from "@serdeo/contracts/platform"
import { priceInput, type CountryPrice } from "@serdeo/contracts/pricing"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { currencyDecimals } from "@serdeo/i18n/format"
import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"
import { pricesQuery, savePrices } from "../api/billing"

export function PriceForm({
  price,
  onDone,
}: {
  price: CountryPrice
  onDone: () => void
}) {
  const t = useTranslations("admin")
  const tPlan = useTranslations("platform.plan")
  const format = useFormat()
  const cache = useQueryClient()
  const { id, currency, starter, business, pro } = price

  const form = useAppForm(priceInput, {
    starter,
    business,
    pro,
    yearlyDiscount: price.yearlyDiscount,
    trialDays: price.trialDays,
    version: price.version,
    reason: "",
  })
  const { control } = form
  const action = useFormAction(form, {
    send: (input) => savePrices(id, input),
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: pricesQuery.queryKey })
      toast.success({ title: t("billing.pricesSaved") })
      onDone()
    },
  })

  return (
    <FormWindow
      title={t("billing.editPrices", { country: format.country(id) })}
      description={t("billing.editText")}
      submitLabel={t("billing.savePrices")}
      action={action}
      onCancel={onDone}
    >
      {plans.map((plan) => (
        <FormField
          key={plan}
          control={control}
          name={plan}
          label={t("billing.planPrice", { plan: tPlan(plan) })}
        >
          {(field) => (
            <AmountInput
              {...field}
              decimals={currencyDecimals(currency)}
              unit={currency}
            />
          )}
        </FormField>
      ))}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={control}
          name="yearlyDiscount"
          label={t("billing.yearlyPercent")}
        >
          {(field) => <AmountInput {...field} decimals={0} unit="%" />}
        </FormField>
        <FormField
          control={control}
          name="trialDays"
          label={t("billing.trialLength")}
        >
          {(field) => <AmountInput {...field} decimals={0} />}
        </FormField>
      </div>
      <FormField control={control} name="reason" label={t("reason")}>
        {(field) => <Textarea dir="auto" className="min-h-20" {...field} />}
      </FormField>
    </FormWindow>
  )
}
