"use client"

import { couponInput, type Coupon } from "@serdeo/contracts/pricing"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Input } from "@serdeo/ui/components/input"
import { toast } from "@serdeo/ui/components/toast"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { DateInput } from "@serdeo/ui/patterns/date-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { saveRecord } from "@/shared/api"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"

export function CouponForm({
  coupon,
  onDone,
}: {
  coupon?: Coupon
  onDone: () => void
}) {
  const t = useTranslations("admin.coupons")
  const format = useFormat()
  const cache = useQueryClient()

  const form = useAppForm(couponInput, {
    code: coupon?.code ?? "",
    percent: coupon?.percent,
    months: coupon?.months ?? 1,
    maxUses: coupon?.maxUses ?? 0,
    until: coupon?.until ?? "",
  })
  const { control } = form
  const action = useFormAction(form, {
    send: (input) => saveRecord("platform/coupons", input, coupon?.id),
    fields: { "code-taken": "code" },
    onSuccess: (_, { code }) => {
      void cache.invalidateQueries({ queryKey: ["platform/coupons"] })
      toast.success({ title: t("saved", { code }) })
      onDone()
    },
  })

  return (
    <FormWindow
      title={coupon ? t("edit") : t("new")}
      description={t("formText")}
      submitLabel={t("save")}
      action={action}
      onCancel={onDone}
    >
      <FormField control={control} name="code" label={t("code")}>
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
        <FormField control={control} name="percent" label={t("percent")}>
          {(field) => <AmountInput {...field} decimals={0} unit="%" />}
        </FormField>
        <FormField control={control} name="months" label={t("months")}>
          {(field) => <AmountInput {...field} decimals={0} />}
        </FormField>
        <FormField control={control} name="until" label={t("until")}>
          {(field) => <DateInput {...field} min={format.today()} />}
        </FormField>
        <FormField
          control={control}
          name="maxUses"
          label={t("maxUses")}
          description={t("maxUsesHelp")}
        >
          {(field) => <AmountInput {...field} decimals={0} />}
        </FormField>
      </div>
    </FormWindow>
  )
}
