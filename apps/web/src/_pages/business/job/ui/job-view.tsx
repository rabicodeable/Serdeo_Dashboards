"use client"

import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { type JobDetails } from "@serdeo/contracts/job"
import { Card, CardContent } from "@serdeo/ui/components/card"
import { WarningIcon } from "@serdeo/ui/icons"
import { Dots } from "@serdeo/ui/patterns/dots"
import { ActionBar, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Stepper } from "@serdeo/ui/patterns/stepper"
import { jobQueries, JobStatusBadge } from "@/entities/job"
import { useJobActions } from "@/features/change-job"
import { useFormat } from "@/shared/format"
import { useCan } from "@/shared/auth"
import { routes } from "@/shared/routes"
import { BackLink, LoadError } from "@/shared/ui"
import { CustomerSection, PriceSection, VisitSection } from "./job-facts"
import { HistorySection } from "./job-history"
import { WorkSection } from "./job-work"
import { JobLoading } from "./job-loading"
import { isTracked, TrackingSection } from "./job-tracking"

const stages = [
  "booked",
  "on-the-way",
  "working",
  "check",
  "link-sent",
  "paid",
] as const

export function JobView({ id, mapToken }: { id: string; mapToken: string }) {
  const job = useQuery(jobQueries.details(id))

  if (job.data) return <LoadedJob job={job.data} mapToken={mapToken} />
  return job.isError ? <LoadError query={job} /> : <JobLoading />
}

function LoadedJob({ job, mapToken }: { job: JobDetails; mapToken: string }) {
  const t = useTranslations("jobs")
  const can = useCan()
  const format = useFormat()
  const { main, menu, windows } = useJobActions(job)
  // The last stage has nothing after it, so it counts as done
  const at = stages.indexOf(job.stage)
  const current = job.stage === "paid" ? stages.length : at

  return (
    <>
      <PageHeader
        back={<BackLink href={routes.jobs} />}
        title={job.number}
        badge={<JobStatusBadge status={job.status} />}
        description={
          <Dots items={[format.name(job.service.name), job.customer.name]} />
        }
        actions={
          <>
            {main && <div className="flex gap-2 max-md:hidden">{main}</div>}
            {menu}
          </>
        }
      />

      {job.status === "review" && (
        <div className="flex gap-3 rounded-xl bg-amber-soft p-4 text-amber-ink">
          <WarningIcon filled className="size-6" />
          <div>
            <p className="font-semibold">{t("checkBanner.title")}</p>
            <p>{t("checkBanner.text", { customer: job.customer.name })}</p>
          </div>
        </div>
      )}

      {job.status !== "cancelled" && (
        <Card>
          <CardContent>
            <Stepper
              steps={stages.map((stage) => t(`stages.${stage}`))}
              current={current}
              progressLabel={t("step", {
                current: at + 1,
                total: stages.length,
              })}
            />
          </CardContent>
        </Card>
      )}

      <div className="grid items-start gap-4 max-md:pb-16 md:gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 md:gap-6 lg:col-span-2">
          {can("tracking.view") && isTracked(job) && (
            <TrackingSection job={job} token={mapToken} />
          )}
          <WorkSection job={job} />
          <div className="max-lg:hidden">
            <HistorySection job={job} />
          </div>
        </div>
        <div className="flex flex-col gap-4 md:gap-6">
          <CustomerSection job={job} />
          <VisitSection job={job} />
          <PriceSection job={job} />
          <div className="lg:hidden">
            <HistorySection job={job} />
          </div>
        </div>
      </div>

      {main && <ActionBar>{main}</ActionBar>}
      {windows}
    </>
  )
}
