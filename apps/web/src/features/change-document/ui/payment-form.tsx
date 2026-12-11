"use client"

import {
  manualMethods,
  manualPaymentInput,
  type InvoiceDetails,
} from "@serdeo/contracts/billing"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { currencyDecimals } from "@serdeo/i18n/format"
import { Input } from "@serdeo/ui/components/input"
import { toast } from "@serdeo/ui/components/toast"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { DateInput } from "@serdeo/ui/patterns/date-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { changeDocument } from "@/entities/billing"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"

/** For cash and transfers. Card payments come from the payment provider only. */
export function PaymentForm({
  invoice: { id, balance, currency },
  onDone,
}: {
  invoice: InvoiceDetails
  onDone: () => void
}) {
  const t = useTranslations("billing")
  const format = useFormat()
  const cache = useQueryClient()

  const form = useAppForm(manualPaymentInput, {
    amount: balance,
    method: "cash",
    date: format.today(),
    reference: "",
  })
  const { control } = form
  const action = useFormAction(form, {
    send: (input) => changeDocument("invoices", id, "payments", input),
    fields: { "amount-too-high": "amount" },
    onSuccess: async () => {
      toast.success({ title: t("steps.payment.done") })
      onDone()
      await cache.invalidateQueries()
    },
  })

  return (
    <FormWindow
      title={t("steps.payment.title")}
      description={t("payment.balance", {
        amount: format.money(balance, currency),
      })}
      submitLabel={t("steps.payment.action")}
      action={action}
      onCancel={onDone}
    >
      <FormField control={control} name="amount" label={t("payment.amount")}>
        {(field) => (
          <AmountInput
            {...field}
            decimals={currencyDecimals(currency)}
            unit={currency}
          />
        )}
      </FormField>
      <FormField control={control} name="method" label={t("payment.method")}>
        {(field) => (
          <SelectInput
            {...field}
            options={manualMethods.map((method) => ({
              value: method,
              label: t(`method.${method}`),
            }))}
          />
        )}
      </FormField>
      <FormField control={control} name="date" label={t("payment.date")}>
        {(field) => <DateInput {...field} max={format.today()} />}
      </FormField>
      <FormField
        control={control}
        name="reference"
        label={t("payment.reference")}
        description={t("payment.referenceHelp")}
        optional
      >
        {(field) => <Input autoComplete="off" {...field} />}
      </FormField>
    </FormWindow>
  )
}
