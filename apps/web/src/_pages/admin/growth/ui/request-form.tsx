"use client"

import {
  requestInput,
  requestStatuses,
  type Request,
} from "@serdeo/contracts/operations"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { saveRecord } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"

export function RequestForm({
  request,
  onDone,
}: {
  request: Request
  onDone: () => void
}) {
  const t = useTranslations("admin.growth")
  const tCommon = useTranslations("common")
  const can = useCan()("platform.marketing.manage")
  const cache = useQueryClient()

  const form = useAppForm(requestInput, {
    status: request.status,
    notes: request.notes,
  })
  const { control } = form
  const action = useFormAction(form, {
    send: (input) => saveRecord("platform/requests", input, request.id),
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: ["platform/requests"] })
      toast.success({ title: tCommon("changesSaved") })
      onDone()
    },
  })

  return (
    <FormWindow
      title={request.name}
      description={request.company}
      submitLabel={t("save")}
      action={action}
      onCancel={onDone}
    >
      <div className="rounded-xl bg-secondary p-4">
        <p dir="auto">{request.message}</p>
        <a
          href={`mailto:${encodeURIComponent(request.email)}`}
          className="mt-1 inline-block font-medium text-primary underline-offset-4 hover:underline"
        >
          <bdi>{request.email}</bdi>
        </a>
      </div>
      <FormField control={control} name="status" label={t("status")}>
        {(field) => (
          <SelectInput
            {...field}
            disabled={!can}
            options={requestStatuses.map((value) => ({
              value,
              label: t(`statuses.${value}`),
            }))}
          />
        )}
      </FormField>
      <FormField control={control} name="notes" label={t("notes")} optional>
        {(field) => <Textarea dir="auto" className="min-h-20" {...field} />}
      </FormField>
    </FormWindow>
  )
}
