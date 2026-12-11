"use client"

import {
  promoCodeInput,
  promoTypes,
  type PromoCode,
} from "@serdeo/contracts/marketing"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"

import { currencyDecimals } from "@serdeo/i18n/format"
import { Input } from "@serdeo/ui/components/input"
import { toast } from "@serdeo/ui/components/toast"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { DateInput } from "@serdeo/ui/patterns/date-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { saveRecord } from "@/shared/api"
import { useSession } from "@/shared/auth"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"

export function PromoCodeForm({
  promo,
  onDone,
}: {
  promo?: PromoCode
  onDone: () => void
}) {
  const t = useTranslations("marketing.promo")
  const format = useFormat()
  const cache = useQueryClient()
  const { business } = useSession()
  const currency = business?.currency ?? "USD"

  const form = useAppForm(promoCodeInput, {
    code: promo?.code ?? "",
    type: promo?.type ?? "percent",
    value: promo?.value,
    from: promo?.from ?? format.today(),
    until: promo?.until ?? "",
    maxUses: promo?.maxUses ?? 0,
  })
  const { control } = form
  const type = useWatch({ control, name: "type" })
  const action = useFormAction(form, {
    send: (input) => saveRecord("promo-codes", input, promo?.id),
    fields: { "code-taken": "code" },
    onSuccess: (_, { code }) => {
      void cache.invalidateQueries({ queryKey: ["promo-codes"] })
      toast.success({ title: t("saved", { code }) })
      onDone()
    },
  })

  return (
    <FormWindow
      title={promo ? t("edit") : t("new")}
      description={t("formText")}
      submitLabel={t("save")}
      action={action}
      onCancel={onDone}
    >
      <FormField
        control={control}
        name="code"
        label={t("code")}
        description={t("codeHelp")}
      >
        {(field) => (
          <Input
            dir="ltr"
            autoComplete="off"
            className="uppercase"
            {...field}
          />
        )}
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField control={control} name="type" label={t("type")}>
          {(field) => (
            <SelectInput
              {...field}
              options={promoTypes.map((value) => ({
                value,
                label: t(`types.${value}`),
              }))}
            />
          )}
        </FormField>
        <FormField control={control} name="value" label={t("value")}>
          {(field) => (
            <AmountInput
              {...field}
              decimals={type === "percent" ? 2 : currencyDecimals(currency)}
              unit={type === "percent" ? "%" : currency}
            />
          )}
        </FormField>
        <FormField control={control} name="from" label={t("from")}>
          {(field) => <DateInput {...field} />}
        </FormField>
        <FormField control={control} name="until" label={t("until")}>
          {(field) => <DateInput {...field} min={format.today()} />}
        </FormField>
      </div>
      <FormField
        control={control}
        name="maxUses"
        label={t("maxUses")}
        description={t("maxUsesHelp")}
      >
        {(field) => <AmountInput {...field} decimals={0} />}
      </FormField>
    </FormWindow>
  )
}
