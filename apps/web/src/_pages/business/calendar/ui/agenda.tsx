"use client"

import { cn } from "cn"
import { type Job } from "@serdeo/contracts/job"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { addDays } from "@serdeo/i18n/format"
import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@serdeo/ui/icons"
import { rowLink } from "@serdeo/ui/patterns/data-table"
import { IconButton } from "@serdeo/ui/patterns/icon-button"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { JobStatusBadge } from "@/entities/job"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

/** The calendar on phones: a week to tap, and the visits of one day. */
export function Agenda({
  week,
  shown,
  today,
  loading,
  jobsOn,
  onShow,
}: {
  week: string[]
  shown: string
  today: string
  loading: boolean
  jobsOn: (date: string) => Job[]
  onShow: (date: string) => void
}) {
  const t = useTranslations("calendar")
  const format = useFormat()
  const jobs = jobsOn(shown).sort((a, b) => a.start - b.start)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-1">
        <h2 aria-live="polite" className="flex-1 text-base font-semibold">
          {format.date(shown, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </h2>
        <IconButton
          icon={ChevronLeftIcon}
          label={t("previous.week")}
          onClick={() => onShow(addDays(shown, -7))}
        />
        <IconButton
          icon={ChevronRightIcon}
          label={t("next.week")}
          onClick={() => onShow(addDays(shown, 7))}
        />
      </div>

      <div className="grid grid-cols-7 gap-1">
        {week.map((date) => (
          <button
            key={date}
            type="button"
            aria-pressed={date === shown}
            onClick={() => onShow(date)}
            className="group flex h-16 flex-col items-center justify-center gap-0.5 rounded-xl text-xs text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {format.date(date, { weekday: "short" })}
            <span
              className={cn(
                "text-base font-semibold text-foreground group-aria-pressed:text-primary-foreground",
                date === today && "text-primary",
              )}
            >
              {format.date(date, { day: "numeric" })}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "size-1 rounded-full",
                jobsOn(date).length > 0 &&
                  "bg-primary group-aria-pressed:bg-primary-foreground",
              )}
            />
            {jobsOn(date).length > 0 && (
              <span className="sr-only">
                {t("visits", { count: jobsOn(date).length })}
              </span>
            )}
          </button>
        ))}
      </div>

      <Card className="-mx-4 rounded-none py-0">
        {loading ? (
          <div className="flex flex-col gap-3 p-4">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        ) : jobs.length ? (
          <ul className="divide-y">
            {jobs.map((job) => (
              <li key={job.id} className="relative flex gap-3 px-4 py-3.5">
                <span className="w-17 shrink-0 text-[0.8125rem] text-muted-foreground tabular-nums">
                  <span className="block font-semibold text-foreground">
                    {format.time(job.start)}
                  </span>
                  {format.time(job.start + job.duration)}
                </span>
                <span className="min-w-0 flex-1">
                  <Link href={routes.job(job.id)} className={rowLink}>
                    {job.customer.name}
                  </Link>
                  <span className="block truncate text-muted-foreground">
                    {format.name(job.service.name)}
                  </span>
                  <span className="block truncate text-[0.8125rem] text-muted-foreground">
                    {job.technician?.name ?? t("unassigned")}
                  </span>
                </span>
                <span>
                  <JobStatusBadge status={job.status} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <StateMessage
            icon={CalendarIcon}
            tone="neutral"
            title={t("nothing")}
            description={t("nothingHelp")}
          />
        )}
      </Card>
    </div>
  )
}
