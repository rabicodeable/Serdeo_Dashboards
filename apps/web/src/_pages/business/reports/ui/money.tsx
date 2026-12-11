"use client"

import { type Report } from "@serdeo/contracts/report"
import { useTranslations } from "next-intl"

import { InvoiceIcon, JobsIcon, MoneyIcon } from "@serdeo/ui/icons"
import { StatCard, StatGrid } from "@serdeo/ui/patterns/stat-card"
import { useFormat } from "@/shared/format"
import { DayChart } from "./day-chart"
import { FigureBars } from "./figure-bars"

export function Money({ report }: { report: Report }) {
  const t = useTranslations("reports")
  const tMethod = useTranslations("billing.method")
  const format = useFormat()
  const { currency, days, before, unpaid, averageJob, completed } = report
  const money = (minor: number) => format.money(minor, currency)

  const income = days.reduce((sum, day) => sum + day.income, 0)
  const change = format.change(income, before.income)

  return (
    <>
      <StatGrid>
        <StatCard
          icon={MoneyIcon}
          label={t("income")}
          value={money(income)}
          note={change ? t("change", { change }) : t("received")}
          trend={
            change ? (income >= before.income ? "good" : "bad") : undefined
          }
        />
        <StatCard
          icon={JobsIcon}
          label={t("averageJob")}
          value={money(averageJob)}
          note={t("completedJobs", { count: completed })}
        />
        <StatCard
          icon={InvoiceIcon}
          label={t("unpaid")}
          value={money(unpaid.amount)}
          note={t("invoices", { count: unpaid.count })}
        />
      </StatGrid>
      <DayChart
        title={t("incomeByDay")}
        days={days}
        read={(day) => day.income}
        format={money}
        formatTick={(minor) => format.shortMoney(minor, currency)}
      />
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        <FigureBars
          title={t("byService")}
          format={money}
          items={report.services.map(({ id, name, value }) => ({
            id,
            value,
            label: format.name(name),
          }))}
        />
        <FigureBars
          title={t("byMethod")}
          format={money}
          items={report.methods.map(({ id, value }) => ({
            id,
            value,
            label: tMethod(id),
          }))}
        />
      </div>
    </>
  )
}
