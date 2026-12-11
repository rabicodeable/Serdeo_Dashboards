"use client"

import { refundInput, type InvoiceDetails } from "@serdeo/contracts/billing"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { currencyDecimals } from "@serdeo/i18n/format"
import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { Dots } from "@serdeo/ui/patterns/dots"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { changeDocument } from "@/entities/billing"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"

/** Records money given back. Card refunds are made at the payment provider. */
export function RefundForm({
  invoice: { id, payments, currency },
  onDone,
}: {
  invoice: InvoiceDetails
  onDone: () => void
}) {
  const t = useTranslations("billing")
  const format = useFormat()
  const cache = useQueryClient()

  const options = payments
    .filter(({ status, amount, refunded }) => {
      return status !== "failed" && amount > refunded
    })
    .map((payment) => ({ ...payment, left: payment.amount - payment.refunded }))
  const [first] = options

  const form = useAppForm(refundInput, {
    paymentId: first?.id ?? "",
    amount: first?.left,
    reason: "",
  })
  const { control, setValue } = form
  const action = useFormAction(form, {
    send: (input) => changeDocument("invoices", id, "refund", input),
    fields: { "amount-too-high": "amount" },
    onSuccess: async () => {
      toast.success({ title: t("steps.refund.done") })
      onDone()
      await cache.invalidateQueries()
    },
  })

  return (
    <FormWindow
      title={t("steps.refund.title")}
      description={t("steps.refund.text")}
      submitLabel={t("steps.refund.action")}
      action={action}
      onCancel={onDone}
    >
      <FormField control={control} name="paymentId" label={t("refund.payment")}>
        {({ onChange, ...field }) => (
          <SelectInput
            {...field}
            onChange={(value) => {
              onChange(value)
              const chosen = options.find((option) => option.id === value)
              if (chosen) setValue("amount", chosen.left)
            }}
            options={options.map(({ id: value, left, method, date }) => ({
              value,
              label: (
                <Dots
                  items={[
                    format.money(left, currency),
                    t(`method.${method}`),
                    format.date(date),
                  ]}
                />
              ),
            }))}
          />
        )}
      </FormField>
      <FormField control={control} name="amount" label={t("payment.amount")}>
        {(field) => (
          <AmountInput
            {...field}
            decimals={currencyDecimals(currency)}
            unit={currency}
          />
        )}
      </FormField>
      <FormField control={control} name="reason" label={t("refund.reason")}>
        {(field) => <Textarea {...field} />}
      </FormField>
    </FormWindow>
  )
}
