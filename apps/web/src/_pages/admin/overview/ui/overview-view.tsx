"use client"

import { type PlatformOverview } from "@serdeo/contracts/platform"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import {
  BusinessIcon,
  ClockIcon,
  MoneyIcon,
  WarningIcon,
} from "@serdeo/ui/icons"
import { Dots } from "@serdeo/ui/patterns/dots"
import { rowLink } from "@serdeo/ui/patterns/data-table"
import { Meter } from "@serdeo/ui/patterns/meter"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { PhoneTools } from "@/widgets/app-shell"
import { Avatar } from "@serdeo/ui/patterns/person"
import { Section } from "@serdeo/ui/patterns/section"
import { StatCard, StatGrid } from "@serdeo/ui/patterns/stat-card"
import { TrendChart } from "@serdeo/ui/patterns/trend-chart"
import { businessQueries, BusinessStatusBadge } from "@/entities/business"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { DashboardSkeleton, LoadError, MoreLink } from "@/shared/ui"

export function OverviewView() {
  const query = useQuery(businessQueries.overview)

  if (query.data) return <LoadedOverview data={query.data} />
  return query.isError ? <LoadError query={query} /> : <DashboardSkeleton />
}

function LoadedOverview({ data }: { data: PlatformOverview }) {
  const t = useTranslations("platform")
  const format = useFormat()

  const money = (minor: number) => format.money(minor, "USD")
  const income = data.monthly.at(-1)?.amount ?? 0
  const before = data.monthly.at(-2)?.amount ?? 0

  return (
    <>
      <PageHeader
        title={t("overview.title")}
        description={t("overview.currency")}
        actions={<PhoneTools />}
      />

      <StatGrid>
        <StatCard
          icon={MoneyIcon}
          label={t("overview.monthly")}
          value={money(income)}
          note={t("overview.monthlyNote", {
            change: format.change(income, before) ?? "",
          })}
          trend={
            income === before ? undefined : income > before ? "good" : "bad"
          }
        />
        <StatCard
          icon={BusinessIcon}
          label={t("overview.paying")}
          value={format.number(data.paying)}
          note={t("overview.payingNote", {
            count: data.paying - data.payingBefore,
          })}
          trend="good"
        />
        <StatCard
          icon={ClockIcon}
          label={t("overview.trials")}
          value={format.number(data.trials)}
          note={t("overview.trialsNote", { count: data.trialsEndingSoon })}
        />
        <StatCard
          icon={WarningIcon}
          label={t("overview.pastDue")}
          value={format.number(data.pastDue.count)}
          note={t("overview.pastDueNote", {
            amount: money(data.pastDue.amount),
          })}
          trend={data.pastDue.count ? "bad" : undefined}
        />
      </StatGrid>

      <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-3">
        <Section title={t("overview.chart")} className="lg:col-span-2">
          <TrendChart
            kind="line"
            title={t("overview.chart")}
            points={data.monthly.map(({ month, amount }) => ({
              id: month,
              label: format.date(month, { month: "short", year: "2-digit" }),
              value: amount,
            }))}
            format={money}
            formatTick={(value) => format.shortMoney(value, "USD")}
          />
        </Section>

        <Section title={t("overview.plans")}>
          <div className="flex flex-col gap-5">
            {data.plans.map(({ plan, count, amount }) => (
              <div key={plan}>
                <Meter
                  label={t(`plan.${plan}`)}
                  value={amount}
                  max={income}
                  note={money(amount)}
                />
                <p className="mt-1 text-[0.8125rem] text-muted-foreground">
                  {t("overview.planCount", { count })}
                </p>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Section
        title={t("overview.newest")}
        action={
          <MoreLink href={routes.businesses}>{t("overview.all")}</MoreLink>
        }
      >
        <ul className="-my-3 divide-y">
          {data.newest.map((business) => (
            <li
              key={business.id}
              className="relative flex items-center gap-3 py-3"
            >
              <Avatar name={business.name.en} />
              <span className="min-w-0 flex-1">
                <Link href={routes.business(business.id)} className={rowLink}>
                  {format.name(business.name)}
                </Link>
                <span className="block truncate text-[0.8125rem] text-muted-foreground">
                  <Dots
                    items={[
                      format.country(business.country),
                      format.date(business.joined),
                    ]}
                  />
                </span>
              </span>
              <BusinessStatusBadge status={business.status} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
