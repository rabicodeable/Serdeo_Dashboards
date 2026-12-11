"use client"

import { cn } from "cn"
import { type Job } from "@serdeo/contracts/job"
import { toLanes } from "@serdeo/domain/lanes"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { jobTone } from "@/entities/job"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

type Column = { id: string; title: string; active?: boolean; jobs: Job[] }

/** Height of one hour, in rem. */
const hour = 4
const rem = (minutes: number) => `${(minutes / 60) * hour}rem`

/** Hours from top to bottom, one column per technician or day. */
export function TimeGrid({
  columns,
  onColumn,
}: {
  columns: Column[]
  onColumn?: (id: string) => void
}) {
  const t = useTranslations("calendar")
  const format = useFormat()

  // A normal day, and longer when a visit starts early or ends late
  const visits = columns.flatMap(({ jobs }) => jobs)
  const opens = Math.min(480, ...visits.map(({ start }) => start))
  const closes = Math.max(1080, ...visits.map((j) => j.start + j.duration))
  const first = Math.floor(opens / 60)
  const hours = Math.ceil(closes / 60) - first

  return (
    <Card className="overflow-x-auto py-0">
      <div
        className="grid min-w-[48rem]"
        style={{
          gridTemplateColumns: `4.5rem repeat(${columns.length}, minmax(7rem, 1fr))`,
        }}
      >
        <span className="border-b bg-muted/60" />
        {columns.map(({ id, title, active, jobs }) => {
          const content = (
            <>
              <span
                className={cn("block font-semibold", active && "text-primary")}
              >
                {title}
              </span>
              <span className="text-[0.8125rem] text-muted-foreground">
                {t("visits", { count: jobs.length })}
              </span>
            </>
          )
          const look = "border-s border-b bg-muted/60 px-3 py-2.5 text-start"
          return onColumn ? (
            <button
              key={id}
              type="button"
              onClick={() => onColumn(id)}
              className={cn(
                look,
                "outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
              )}
            >
              {content}
            </button>
          ) : (
            <div key={id} className={look}>
              {content}
            </div>
          )
        })}

        <div aria-hidden="true" className="pt-2">
          {Array.from({ length: hours }, (_, index) => (
            <span
              key={index}
              className="block pe-2 text-end text-[0.75rem] text-muted-foreground"
              style={{ height: `${hour}rem` }}
            >
              <span className="relative -top-2">
                {format.time((first + index) * 60)}
              </span>
            </span>
          ))}
        </div>

        {columns.map(({ id, title, jobs }) => (
          <ul
            key={id}
            aria-label={title}
            className="relative mt-2 border-s"
            style={{
              height: `${hours * hour}rem`,
              backgroundImage: `repeating-linear-gradient(to bottom, var(--border) 0 1px, transparent 1px ${hour}rem)`,
            }}
          >
            {toLanes(jobs).map(({ item: job, lane, lanes }) => (
              <li
                key={job.id}
                className="absolute p-0.5"
                style={{
                  top: rem(job.start - first * 60),
                  height: rem(job.duration),
                  insetInlineStart: `${(lane / lanes) * 100}%`,
                  width: `${100 / lanes}%`,
                }}
              >
                <Link
                  href={routes.job(job.id)}
                  className={cn(
                    "block h-full overflow-hidden rounded-lg border-s-3 border-current px-2 py-1.5 text-[0.8125rem] leading-4.5 transition-shadow outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50",
                    jobTone(job.status),
                  )}
                >
                  <span className="block truncate font-semibold">
                    {job.customer.name}
                  </span>
                  <span className="block truncate">
                    {format.time(job.start)}
                  </span>
                  <span className="block truncate">
                    {format.name(job.service.name)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </Card>
  )
}
