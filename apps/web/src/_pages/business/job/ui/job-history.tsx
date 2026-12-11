"use client"

import { type JobDetails } from "@serdeo/contracts/job"
import { useTranslations } from "next-intl"

import { Dots } from "@serdeo/ui/patterns/dots"
import { Section } from "@serdeo/ui/patterns/section"
import { Timeline } from "@serdeo/ui/patterns/timeline"
import { useFormat } from "@/shared/format"

export function HistorySection({ job }: { job: JobDetails }) {
  const t = useTranslations("jobs")
  const format = useFormat()

  return (
    <Section title={t("details.history")}>
      <Timeline
        items={job.events.map(({ id, type, by, at, reason }) => ({
          id,
          title: t(`events.${type}`),
          note: (
            <>
              <Dots items={[format.moment(at), by || t("details.office")]} />
              {reason && (
                <span dir="auto" className="block text-foreground">
                  {t("details.reason", { reason })}
                </span>
              )}
            </>
          ),
        }))}
      />
    </Section>
  )
}
