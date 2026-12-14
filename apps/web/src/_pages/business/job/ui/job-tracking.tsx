"use client"

import { type JobDetails } from "@serdeo/contracts/job"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Skeleton } from "@serdeo/ui/components/skeleton"
import { TrackingIcon } from "@serdeo/ui/icons"
import { Section } from "@serdeo/ui/patterns/section"
import {
  Arrival,
  StateBadge,
  TechnicianAvatar,
  trackingQuery,
} from "@/entities/tracking"
import { routes } from "@/shared/routes"
import { LinkButton } from "@/shared/ui"
import { LiveMap } from "@/widgets/live-map"

/** Stages where the technician is out on this job. */
export const isTracked = (job: JobDetails) =>
  job.stage === "on-the-way" || job.stage === "working"

/** The technician driving to this job, or working there, on a small map. */
export function TrackingSection({
  job,
  token,
}: {
  job: JobDetails
  token: string
}) {
  const t = useTranslations("tracking")
  const board = useQuery(trackingQuery)
  const technician = board.data?.technicians.find(
    (person) => person.job?.id === job.id,
  )

  if (board.isError || (board.data && !technician)) return null

  return (
    <Section
      title={t("job.title")}
      action={
        technician && (
          <LinkButton
            href={`${routes.tracking}?t=${technician.id}`}
            size="sm"
            variant="ghost"
          >
            <TrackingIcon />
            {t("openMap")}
          </LinkButton>
        )
      }
    >
      {board.data && technician ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <TechnicianAvatar technician={technician} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="font-semibold">
                {t(
                  technician.state === "on-site"
                    ? "job.on-site"
                    : "job.on-the-way",
                  { name: technician.name },
                )}
              </p>
              <p className="text-[0.8125rem] text-muted-foreground">
                <Arrival job={technician.job} />
              </p>
            </div>
            <StateBadge state={technician.state} />
          </div>
          <LiveMap
            token={token}
            board={board.data}
            selected={technician.id}
            only={{ technician: technician.id, job: job.id }}
            className="h-72 rounded-lg border"
          />
        </div>
      ) : (
        <Skeleton aria-hidden="true" className="h-88 rounded-lg" />
      )}
    </Section>
  )
}
