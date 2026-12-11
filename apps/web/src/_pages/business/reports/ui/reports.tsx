"use client"

import { reportRanges } from "@serdeo/contracts/report"
import { useQuery } from "@tanstack/react-query"
import { useQueryStates } from "nuqs"
import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import { DownloadIcon } from "@serdeo/ui/icons"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { Segmented } from "@serdeo/ui/patterns/segmented"
import { ViewTabs } from "@serdeo/ui/patterns/view-tabs"
import { downloadCsv } from "@/shared/download"
import { DashboardSkeleton, LoadError, PlanNeeded } from "@/shared/ui"
import { reportQuery } from "../api/report-query"
import { reportParams, reportTabs } from "../model/params"
import { toRows } from "../model/to-rows"
import { Bookings } from "./bookings"
import { CustomerFigures } from "./customer-figures"
import { Money } from "./money"
import { TeamFigures } from "./team-figures"

export function Reports() {
  const t = useTranslations("reports")
  const [{ tab, range }, setState] = useQueryStates(reportParams)
  const query = useQuery(reportQuery(range))

  if (query.isError && !query.data) return <LoadError query={query} />
  if (!query.data) return <DashboardSkeleton />
  const { data } = query
  const { advanced, currency } = data

  return (
    <>
      <PageHeader
        title={t("title")}
        actions={
          <Button
            variant="outline"
            onClick={() =>
              downloadCsv(
                `${tab}-${range}`,
                toRows(data, tab, {
                  date: t("csv.date"),
                  name: t("csv.name"),
                  income: t("income"),
                  bookings: t("bookings"),
                  completed: t("completed"),
                }),
              )
            }
          >
            <DownloadIcon />
            {t("download")}
          </Button>
        }
      />
      <Segmented
        label={t("range.label")}
        options={reportRanges.map((value) => ({
          value,
          label: t("range.days", { count: Number(value) }),
        }))}
        value={range}
        onChange={(next) => void setState({ range: next })}
      />
      <ViewTabs
        label={t("tabs.label")}
        options={reportTabs.map((value) => ({
          value,
          label: t(`tabs.${value}`),
        }))}
        value={tab}
        onChange={(next) => void setState({ tab: next })}
      />
      <div
        aria-busy={query.isPlaceholderData}
        className="flex flex-col gap-4 transition-opacity aria-busy:opacity-60 md:gap-6"
      >
        {tab === "money" ? (
          <Money report={data} />
        ) : tab === "bookings" ? (
          <Bookings report={data} />
        ) : !advanced ? (
          <PlanNeeded feature="advanced-reports" />
        ) : tab === "team" ? (
          <TeamFigures team={advanced.team} currency={currency} />
        ) : (
          <CustomerFigures figures={advanced} currency={currency} />
        )}
      </div>
    </>
  )
}
