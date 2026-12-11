"use client"

import { type Health } from "@serdeo/contracts/operations"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import {
  InfoIcon,
  RepeatIcon,
  SecurityIcon,
  WarningIcon,
} from "@serdeo/ui/icons"
import { Dots } from "@serdeo/ui/patterns/dots"
import { Notice } from "@serdeo/ui/patterns/notice"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { Section } from "@serdeo/ui/patterns/section"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { TrendChart } from "@serdeo/ui/patterns/trend-chart"
import { useFormat } from "@/shared/format"
import { DashboardSkeleton, FigureCards, LoadError } from "@/shared/ui"
import { healthQuery } from "../api/health"

const badges = { ok: "green", slow: "amber", down: "red" } as const
const notices = { ok: "success", slow: "warning", down: "error" } as const

const worst = (parts: Health["parts"]) =>
  (["down", "slow"] as const).find((status) =>
    parts.some((part) => part.status === status),
  ) ?? "ok"

export function HealthView() {
  const t = useTranslations("admin.health")
  const format = useFormat()
  const query = useQuery(healthQuery)

  if (query.isError && !query.data) return <LoadError query={query} />
  if (!query.data) return <DashboardSkeleton />
  const { parts, days, queue, backup, version } = query.data
  const state = worst(parts)
  const affected = parts
    .filter(({ status }) => status !== "ok")
    .map(({ id }) => t(`part.${id}`))

  return (
    <>
      <PageHeader title={t("title")} />
      <Notice tone={notices[state]} title={t(state === "ok" ? "good" : state)}>
        {affected.length
          ? t("problemText", { parts: affected.join(", ") })
          : t("goodText")}
      </Notice>
      <FigureCards
        items={[
          {
            icon: WarningIcon,
            label: t("errors"),
            value: format.number(days.at(-1)?.errors ?? 0),
            note: t("errorsNote", { count: days.at(-2)?.errors ?? 0 }),
          },
          {
            icon: RepeatIcon,
            label: t("queue"),
            value: format.number(queue),
            note: t("queueNote"),
          },
          {
            icon: SecurityIcon,
            label: t("backup"),
            value: format.moment(backup),
            note: t("backupNote"),
          },
          {
            icon: InfoIcon,
            label: t("version"),
            value: version,
            note: t("versionNote"),
          },
        ]}
      />
      <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-2">
        <Section title={t("parts")}>
          <ul className="-my-3 divide-y">
            {parts.map(({ id, status, uptime, response }) => (
              <li
                key={id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <span className="min-w-0">
                  <span className="block font-medium">{t(`part.${id}`)}</span>
                  <span className="text-[0.8125rem] text-muted-foreground">
                    <Dots
                      items={[
                        t("uptime", { rate: format.percent(uptime) }),
                        t("response", { time: response }),
                      ]}
                    />
                  </span>
                </span>
                <StatusBadge tone={badges[status]}>
                  {t(`status.${status}`)}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </Section>
        <Section title={t("chart")}>
          <TrendChart
            kind="bars"
            title={t("chart")}
            format={format.number}
            formatTick={format.number}
            points={days.map(({ date, errors }) => ({
              id: date,
              label: format.date(date, { day: "numeric", month: "short" }),
              value: errors,
            }))}
          />
        </Section>
      </div>
    </>
  )
}
