"use client"

import { staffInput } from "@serdeo/contracts/staff"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Input } from "@serdeo/ui/components/input"
import { toast } from "@serdeo/ui/components/toast"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { saveRecord } from "@/shared/api"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { staffQuery } from "../api/settings"

export function StaffForm({ onDone }: { onDone: () => void }) {
  const t = useTranslations("admin.staff")
  const cache = useQueryClient()

  const form = useAppForm(staffInput, { name: "", email: "" })
  const { control } = form
  const action = useFormAction(form, {
    send: (input) => saveRecord("platform/staff", input),
    fields: { "email-taken": "email" },
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: staffQuery.queryKey })
      toast.success({ title: t("sent") })
      onDone()
    },
  })

  return (
    <FormWindow
      title={t("add")}
      description={t("addText")}
      submitLabel={t("send")}
      action={action}
      onCancel={onDone}
    >
      <FormField control={control} name="name" label={t("name")}>
        {(field) => <Input autoComplete="off" {...field} />}
      </FormField>
      <FormField control={control} name="email" label={t("email")}>
        {(field) => (
          <Input type="email" dir="ltr" autoComplete="off" {...field} />
        )}
      </FormField>
    </FormWindow>
  )
}
