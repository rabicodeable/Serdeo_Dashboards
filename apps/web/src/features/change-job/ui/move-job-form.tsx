"use client"

import { moveJobInput, type JobDetails } from "@serdeo/contracts/job"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { toast } from "@serdeo/ui/components/toast"
import { jobQueries, moveJob, VisitTimeFields } from "@/entities/job"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"

/** Another time, another technician, or both. Also the way to assign a job. */
export function MoveJobForm({
  job,
  onDone,
}: {
  job: JobDetails
  onDone: () => void
}) {
  const t = useTranslations("jobs.move")
  const format = useFormat()
  const cache = useQueryClient()
  const today = format.today()

  const form = useAppForm(moveJobInput, {
    date: job.date > today ? job.date : today,
    start: String(job.start),
    technicianId: job.technician?.id ?? "",
  })
  const action = useFormAction(form, {
    send: (input) => moveJob(job.id, input),
    fields: { "time-taken": "start" },
    onSuccess: async (updated) => {
      toast.success({ title: t("done", { number: job.number }) })
      onDone()
      await cache.invalidateQueries({ queryKey: jobQueries.all })
      cache.setQueryData(jobQueries.details(job.id).queryKey, updated)
    },
  })

  return (
    <FormWindow
      title={t("title", { number: job.number })}
      description={t("text", { customer: job.customer.name })}
      submitLabel={t("submit")}
      action={action}
      onCancel={onDone}
    >
      <VisitTimeFields
        form={form as never}
        serviceId={job.service.id}
        jobId={job.id}
      />
    </FormWindow>
  )
}
