"use client"

import { newJobInput } from "@serdeo/contracts/job"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useWatch, type UseFormReturn } from "react-hook-form"

import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SearchSelect } from "@serdeo/ui/patterns/search-select"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { createJob, jobQueries, VisitTimeFields } from "@/entities/job"
import { catalogQueries } from "@/shared/catalog"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

export function CreateJobForm({
  customerId = "",
  date,
  onCancel,
}: {
  customerId?: string
  date?: string
  onCancel: () => void
}) {
  const t = useTranslations("jobs.create")
  const format = useFormat()
  const router = useRouter()
  const cache = useQueryClient()
  const today = format.today()

  const form = useAppForm(newJobInput, {
    customerId,
    serviceId: "",
    date: date && date > today ? date : today,
    start: "",
    technicianId: "",
    notes: "",
  })
  const { control, setValue } = form
  const serviceId = useWatch({ control, name: "serviceId" })

  const services = useQuery(catalogQueries.services)
  const customers = useQuery(catalogQueries.customers)

  const action = useFormAction(form, {
    send: createJob,
    fields: { "time-taken": "start" },
    onSuccess: (job) => {
      void cache.invalidateQueries({ queryKey: jobQueries.all })
      toast.success({ title: t("done", { number: job.number }) })
      router.push(routes.job(job.id))
    },
  })

  return (
    <FormWindow
      title={t("title")}
      description={t("text")}
      submitLabel={t("submit")}
      action={action}
      onCancel={onCancel}
    >
      <FormField control={control} name="customerId" label={t("customer")}>
        {(field) => (
          <SearchSelect
            {...field}
            placeholder={t("customerPlaceholder")}
            options={(customers.data ?? []).map(({ id, name, phone }) => ({
              value: id,
              label: name,
              note: phone,
            }))}
          />
        )}
      </FormField>

      <FormField control={control} name="serviceId" label={t("service")}>
        {({ onChange, ...field }) => (
          <SelectInput
            {...field}
            onChange={(value) => {
              onChange(value)
              // Another service has other free times
              setValue("start", "")
              setValue("technicianId", "")
            }}
            options={(services.data ?? []).map(({ id, name }) => ({
              value: id,
              label: format.name(name),
            }))}
          />
        )}
      </FormField>

      <VisitTimeFields
        form={form as unknown as TimeForm}
        serviceId={serviceId}
      />

      <FormField control={control} name="notes" label={t("notes")} optional>
        {(field) => <Textarea {...field} />}
      </FormField>
    </FormWindow>
  )
}

/** The time fields know only their own part of the form. */
type TimeForm = UseFormReturn<
  { date: string; start: string; technicianId: string },
  unknown,
  unknown
>
