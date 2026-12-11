"use client"

import { type Dashboard } from "@serdeo/contracts/dashboard"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import {
  CalendarIcon,
  JobsIcon,
  MoneyIcon,
  PaymentIcon,
  PhotoIcon,
} from "@serdeo/ui/icons"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { Section } from "@serdeo/ui/patterns/section"
import { StatCard, StatGrid } from "@serdeo/ui/patterns/stat-card"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { TrendChart } from "@serdeo/ui/patterns/trend-chart"
import { CreateJob } from "@/features/create-job"
import { useCan, useSession } from "@/shared/auth"
import { PhoneTools } from "@/widgets/app-shell"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { DashboardSkeleton, LoadError, MoreLink } from "@/shared/ui"
import { dashboardQuery } from "../api/dashboard-query"
import { Attention } from "./attention"
import { Checklist } from "./checklist"
import { Visit } from "./visit"

export function DashboardView() {
  const query = useQuery(dashboardQuery)

  if (query.data) return <LoadedDashboard data={query.data} />
  return query.isError ? <LoadError query={query} /> : <DashboardSkeleton />
}

function LoadedDashboard({ data }: { data: Dashboard }) {
  const t = useTranslations("dashboard")
  const can = useCan()
  const format = useFormat()
  const { user } = useSession()

  const money = (minor: number) => format.money(minor, data.currency)
  const income = data.income.reduce((total, { amount }) => total + amount, 0)

  const compare = (now: number, before: number) => {
    const change = format.change(now, before)
    return {
      note: change ? t("change", { change }) : t("noBefore"),
      trend:
        !change || now === before ? undefined : now >= before ? "good" : "bad",
    } as const
  }

  return (
    <>
      <PageHeader
        title={t("hello", { name: user.name.split(" ")[0] ?? "" })}
        description={format.date(format.today(), { dateStyle: "full" })}
        actions={
          <>
            <PhoneTools />
            {can("job.manage") && <CreateJob />}
          </>
        }
      />

      <Checklist items={data.checklist} />

      <StatGrid>
        <StatCard
          icon={MoneyIcon}
          label={t("income")}
          value={money(income)}
          {...compare(income, data.incomeBefore)}
        />
        <StatCard
          icon={JobsIcon}
          label={t("jobs")}
          value={format.number(data.jobsThisMonth)}
          {...compare(data.jobsThisMonth, data.jobsMonthBefore)}
        />
        <StatCard
          icon={PaymentIcon}
          label={t("unpaid")}
          value={money(data.unpaid.amount)}
          note={t("unpaidNote", { count: data.unpaid.count })}
        />
        <StatCard
          icon={PhotoIcon}
          label={t("toCheck")}
          value={format.number(data.toCheck)}
          note={t("toCheckNote")}
        />
      </StatGrid>

      <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 max-lg:contents md:gap-6 lg:col-span-2">
          <Section title={t("perDay")} className="max-lg:order-3">
            <TrendChart
              kind="bars"
              title={t("perDay")}
              points={data.income.map(({ date, amount }) => ({
                id: date,
                label: format.date(date, { month: "short", day: "numeric" }),
                value: amount,
              }))}
              format={money}
              formatTick={(value) => format.shortMoney(value, data.currency)}
            />
          </Section>
          <Section
            className="max-lg:order-2"
            title={t("today")}
            action={<MoreLink href={routes.jobs}>{t("allJobs")}</MoreLink>}
          >
            {data.today.length ? (
              <ul className="-my-3 divide-y">
                {data.today.map((job) => (
                  <Visit key={job.id} job={job} />
                ))}
              </ul>
            ) : (
              <StateMessage
                icon={CalendarIcon}
                tone="neutral"
                title={t("nothingToday")}
                description={t("nothingTodayHelp")}
              />
            )}
          </Section>
        </div>

        <Section title={t("attention")} className="max-lg:order-1">
          <Attention data={data} />
        </Section>
      </div>
    </>
  )
}
