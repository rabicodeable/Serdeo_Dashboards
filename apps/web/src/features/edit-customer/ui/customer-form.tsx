"use client"

import { customerInput, type Customer } from "@serdeo/contracts/customer"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { Controller } from "react-hook-form"

import { Input } from "@serdeo/ui/components/input"
import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SwitchRow } from "@serdeo/ui/patterns/switch-row"
import { customerQueries, saveCustomer } from "@/entities/customer"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { routes } from "@/shared/routes"

export function CustomerForm({
  customer,
  onDone,
}: {
  customer?: Customer
  onDone: () => void
}) {
  const t = useTranslations("customers")
  const router = useRouter()
  const cache = useQueryClient()

  const form = useAppForm(customerInput, {
    name: customer?.name ?? "",
    phone: customer?.phone ?? "",
    email: customer?.email ?? "",
    address: customer?.address ?? "",
    notes: customer?.notes ?? "",
    marketing: customer?.marketing ?? false,
  })
  const { control } = form
  const action = useFormAction(form, {
    send: (input) => saveCustomer(input, customer?.id),
    fields: { "phone-taken": "phone" },
    onSuccess: (saved) => {
      void cache.invalidateQueries({ queryKey: customerQueries.all })
      toast.success({
        title: t(customer ? "form.saved" : "form.added", { name: saved.name }),
      })
      onDone()
      if (!customer) router.push(routes.customer(saved.id))
    },
  })

  return (
    <FormWindow
      title={t(customer ? "form.edit" : "form.new")}
      description={t("form.text")}
      submitLabel={t(customer ? "form.save" : "form.add")}
      action={action}
      onCancel={onDone}
    >
      <FormField control={control} name="name" label={t("form.name")}>
        {(field) => <Input autoComplete="off" {...field} />}
      </FormField>
      <FormField
        control={control}
        name="phone"
        label={t("phone")}
        description={t("form.phoneHint")}
      >
        {(field) => (
          <Input type="tel" autoComplete="off" dir="ltr" {...field} />
        )}
      </FormField>
      <FormField control={control} name="email" label={t("email")} optional>
        {(field) => (
          <Input type="email" autoComplete="off" dir="ltr" {...field} />
        )}
      </FormField>
      <FormField control={control} name="address" label={t("address")}>
        {(field) => <Input autoComplete="off" {...field} />}
      </FormField>
      <FormField control={control} name="notes" label={t("notes")} optional>
        {(field) => <Textarea {...field} />}
      </FormField>
      <Controller
        control={control}
        name="marketing"
        render={({ field }) => (
          <SwitchRow
            title={t("form.marketing")}
            text={t("form.marketingHelp")}
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </FormWindow>
  )
}
