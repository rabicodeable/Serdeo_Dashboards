"use client"

import { type TrackedTechnician } from "@serdeo/contracts/tracking"
import { useTranslations } from "next-intl"

import { Dots } from "@serdeo/ui/patterns/dots"
import { useSession } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { minutesUntil, usesMiles } from "../model/tracking"

/** "Arrives 9:05 AM · 6 min away · 1.3 mi left". Nothing when they are not driving. */
export function Arrival({ job }: { job: TrackedTechnician["job"] }) {
  const t = useTranslations("tracking")
  const format = useFormat()
  const { business } = useSession()
  if (!job?.eta || job.meters == null) return null

  const minutes = minutesUntil(job.eta)
  const miles = usesMiles(business?.country)
  const value = Math.round((job.meters / (miles ? 1609.344 : 1000)) * 10) / 10

  return (
    <span suppressHydrationWarning>
      <Dots
        items={[
          <span key="eta" className="font-medium text-foreground">
            {t("eta", { time: format.clock(job.eta) })}
          </span>,
          t("etaIn", { minutes }),
          t(miles ? "mi" : "km", { value: format.number(value) }),
        ]}
      />
    </span>
  )
}
