"use client"

import { type Report } from "@serdeo/contracts/report"

import { Section } from "@serdeo/ui/patterns/section"
import { TrendChart } from "@serdeo/ui/patterns/trend-chart"
import { useFormat } from "@/shared/format"

/** Bars for each day. Long periods are shown by week, so bars stay readable. */
export function DayChart({
  title,
  days,
  read,
  format,
  formatTick,
}: {
  title: string
  days: Report["days"]
  read: (day: Report["days"][number]) => number
  format: (value: number) => string
  formatTick: (value: number) => string
}) {
  const { date } = useFormat()
  const step = days.length > 45 ? 7 : 1
  const groups = Array.from(
    { length: Math.ceil(days.length / step) },
    (_, index) => days.slice(index * step, (index + 1) * step),
  )
  const short = { day: "numeric", month: "short" } as const

  return (
    <Section title={title}>
      <TrendChart
        title={title}
        kind="bars"
        format={format}
        formatTick={formatTick}
        points={groups.map((group) => {
          const first = group[0]?.date ?? ""
          return {
            id: first,
            label: date(first, short),
            value: group.reduce((sum, day) => sum + read(day), 0),
          }
        })}
      />
    </Section>
  )
}
