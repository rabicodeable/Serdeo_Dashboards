"use client"

import { type Report } from "@serdeo/contracts/report"
import { useTranslations } from "next-intl"

import { CalendarIcon, ErrorIcon, SuccessIcon } from "@serdeo/ui/icons"
import { StatCard, StatGrid } from "@serdeo/ui/patterns/stat-card"
import { useFormat } from "@/shared/format"
import { PlanNeeded } from "@/shared/ui"
import { DayChart } from "./day-chart"
import { FigureBars } from "./figure-bars"

export function Bookings({ report }: { report: Report }) {
  const t = useTranslations("reports")
  const tSource = useTranslations("jobs.source")
  const format = useFormat()
  const { days, before, completed, cancelled, advanced } = report

  const bookings = days.reduce((sum, day) => sum + day.bookings, 0)
  const change = format.change(bookings, before.bookings)

  return (
    <>
      <StatGrid>
        <StatCard
          icon={CalendarIcon}
          label={t("bookings")}
          value={format.number(bookings)}
          note={change ? t("change", { change }) : t("inPeriod")}
          trend={
            change ? (bookings >= before.bookings ? "good" : "bad") : undefined
          }
        />
        <StatCard
          icon={SuccessIcon}
          label={t("completed")}
          value={format.number(completed)}
          note={t("inPeriod")}
        />
        <StatCard
          icon={ErrorIcon}
          label={t("cancelled")}
          value={format.number(cancelled)}
          note={t("inPeriod")}
        />
      </StatGrid>
      <DayChart
        title={t("bookingsByDay")}
        days={days}
        read={(day) => day.bookings}
        format={format.number}
        formatTick={format.number}
      />
      {advanced ? (
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <FigureBars
            title={t("funnel")}
            format={format.number}
            items={(["leads", "quotes", "approved"] as const).map((id) => ({
              id,
              label: t(`steps.${id}`),
              value: advanced[id],
            }))}
          />
          <FigureBars
            title={t("bySource")}
            format={format.number}
            items={advanced.sources.map(({ id, value }) => ({
              id,
              value,
              label: tSource(id),
            }))}
          />
        </div>
      ) : (
        <PlanNeeded feature="advanced-reports" />
      )}
    </>
  )
}
