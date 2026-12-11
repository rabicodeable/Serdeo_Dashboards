"use client"

import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useWatch, type UseFormReturn } from "react-hook-form"

import { Skeleton } from "@serdeo/ui/components/skeleton"
import { ChoiceChips } from "@serdeo/ui/patterns/choice-chips"
import { DateInput } from "@serdeo/ui/patterns/date-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { catalogQueries } from "@/shared/catalog"
import { useFormat } from "@/shared/format"
import { jobQueries } from "../api/job-queries"

type VisitTime = { date: string; start: string; technicianId: string }

/**
 * Day, free time and technician. Only free times can be chosen, so every form
 * that books or moves a visit uses these fields.
 */
export function VisitTimeFields({
  form,
  serviceId,
  jobId,
}: {
  form: UseFormReturn<VisitTime, unknown, unknown>
  serviceId: string
  /** The job that moves, so it does not block its own time. */
  jobId?: string
}) {
  const t = useTranslations("jobs.create")
  const format = useFormat()
  const { control, setValue } = form
  const [date, start] = useWatch({ control, name: ["date", "start"] })

  const technicians = useQuery(catalogQueries.technicians)
  const slots = useQuery(jobQueries.slots(serviceId, date, jobId))
  const free = slots.data?.find((slot) => String(slot.start) === start)

  return (
    <>
      <FormField control={control} name="date" label={t("date")}>
        {({ onChange, ...field }) => (
          <DateInput
            {...field}
            min={format.today()}
            onChange={(value) => {
              onChange(value)
              setValue("start", "")
              setValue("technicianId", "")
            }}
          />
        )}
      </FormField>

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
    </>
  )
}
