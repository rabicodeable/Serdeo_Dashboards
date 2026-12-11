"use client"

import { type Job } from "@serdeo/contracts/job"
import Link from "next/link"

import { rowLink } from "@serdeo/ui/patterns/data-table"
import { JobStatusBadge } from "@/entities/job"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

/** One visit of today. The whole row opens the job. */
export function Visit({ job }: { job: Job }) {
  const format = useFormat()

  return (
    <li className="relative flex items-center gap-3 py-3">
      <span className="w-17 shrink-0 text-[0.8125rem] font-medium text-muted-foreground tabular-nums">
        {format.time(job.start)}
      </span>
      <span className="min-w-0 flex-1">
        <Link href={routes.job(job.id)} className={rowLink}>
          {job.customer.name}
        </Link>
        <span className="block truncate text-[0.8125rem] text-muted-foreground">
          {format.name(job.service.name)}
        </span>
      </span>
      <JobStatusBadge status={job.status} />
    </li>
  )
}
