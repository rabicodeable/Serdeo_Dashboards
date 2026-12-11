"use client"

import { newJobInput } from "@serdeo/contracts/job"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"

import { Button } from "@serdeo/ui/components/button"
import {
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHandle,
  DialogTitle,
} from "@serdeo/ui/components/dialog"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { ChoiceChips } from "@serdeo/ui/patterns/choice-chips"
import { DateInput } from "@serdeo/ui/patterns/date-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SearchSelect } from "@serdeo/ui/patterns/search-select"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { useUi } from "@serdeo/ui/patterns/ui-provider"
import { catalogQueries } from "@/entities/catalog"
import { createJob, jobQueries } from "@/entities/job"
import { FormError, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

export function CreateJobForm({ onCancel }: { onCancel: () => void }) {
  const t = useTranslations("jobs.create")
  const { labels } = useUi()
  const format = useFormat()
  const router = useRouter()
  const cache = useQueryClient()

  const form = useAppForm(newJobInput, {
    customerId: "",
    serviceId: "",
    date: format.today(),
    start: "",
    technicianId: "",
    notes: "",
  })
  const { control, setValue } = form
  const [serviceId, date, start] = useWatch({
    control,
    name: ["serviceId", "date", "start"],
  })

  const services = useQuery(catalogQueries.services)
  const customers = useQuery(catalogQueries.customers)
  const technicians = useQuery(catalogQueries.technicians)
  const slots = useQuery(jobQueries.slots(serviceId, date))
  const free = slots.data?.find((slot) => String(slot.start) === start)

  const { submit, pending, error } = useFormAction(form, {
    send: createJob,
    fields: { "time-taken": "start" },
    onSuccess: (job) => {
      void cache.invalidateQueries({ queryKey: jobQueries.all })
      toast.success({ title: t("done", { number: job.number }) })
      router.push(routes.job(job.id))
    },
  })

  /** Another service or day has other free times. */
  const clearTime = () => {
    setValue("start", "")
    setValue("technicianId", "")
  }

  return (
    <form noValidate onSubmit={submit} className="flex min-h-0 flex-col">
      <DialogHandle />
      <DialogBody>
        <div>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("text")}</DialogDescription>
        </div>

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

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={control} name="serviceId" label={t("service")}>
            {({ onChange, ...field }) => (
              <SelectInput
                {...field}
                onChange={(value) => {
                  onChange(value)
                  clearTime()
                }}
                options={(services.data ?? []).map(({ id, name }) => ({
                  value: id,
                  label: format.name(name),
                }))}
              />
            )}
          </FormField>
          <FormField control={control} name="date" label={t("date")}>
            {({ onChange, ...field }) => (
              <DateInput
                {...field}
                min={format.today()}
                onChange={(value) => {
                  onChange(value)
                  clearTime()
                }}
              />
            )}
          </FormField>
        </div>

        <FormField control={control} name="start" label={t("start")}>
          {(field) =>
            slots.isLoading ? (
              <Skeleton className="h-24 rounded-lg" />
            ) : !slots.data?.length ? (
              <p className="rounded-lg border border-dashed border-input p-3 text-muted-foreground">
                {t(serviceId ? "noTimes" : "startHelp")}
              </p>
            ) : (
              <ChoiceChips
                {...field}
                onChange={(value) => {
                  field.onChange(value)
                  setValue("technicianId", "")
                }}
                options={slots.data.map((slot) => ({
                  value: String(slot.start),
                  label: format.time(slot.start),
                }))}
              />
            )
          }
        </FormField>

        {free && (
          <FormField
            control={control}
            name="technicianId"
            label={t("technician")}
            optional
          >
            {(field) => (
              <SelectInput
                {...field}
                placeholder={t("anyone")}
                options={(technicians.data ?? [])
                  .filter(({ id }) => free.technicianIds.includes(id))
                  .map(({ id, name }) => ({ value: id, label: name }))}
              />
            )}
          </FormField>
        )}

        <FormField control={control} name="notes" label={t("notes")} optional>
          {(field) => <Textarea {...field} />}
        </FormField>
        <FormError message={error} />
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" disabled={pending} onClick={onCancel}>
          {labels.cancel}
        </Button>
        <ActionButton type="submit" pending={pending}>
          {t("submit")}
        </ActionButton>
      </DialogFooter>
    </form>
  )
}
