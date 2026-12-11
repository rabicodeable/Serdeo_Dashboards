"use client"

import { usageViews, type BusinessUsage } from "@serdeo/contracts/operations"
import { plans } from "@serdeo/contracts/platform"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import {
  AiIcon,
  EmailIcon,
  MoneyIcon,
  ReportsIcon,
  WhatsAppIcon,
} from "@serdeo/ui/icons"
import { type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { BusinessLink } from "@/entities/business"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { FigureCards } from "@/shared/ui"
import { usageFiguresQuery, usageQuery } from "../api/usage"
import { usageParams } from "../model/params"

export function Usage() {
  const t = useTranslations("admin.usage")
  const tAdmin = useTranslations("admin")
  const tPlatform = useTranslations("platform")
  const format = useFormat()
  const [state, change] = useListState(usageParams)
  const usage = useQuery(usageQuery(state))
  const { data } = useQuery(usageFiguresQuery)

  const money = (minor: number) => format.money(minor, "USD")
  const assistant = ({ assistant: used, assistantLimit }: BusinessUsage) =>
    assistantLimit ? t("ofLimit", { used, limit: assistantLimit }) : "–"
  const spike = ({ spike: times }: BusinessUsage) =>
    times && <StatusBadge tone="amber">{t("spike", { times })}</StatusBadge>
  const cost = (row: BusinessUsage) => (
    <span className="font-medium tabular-nums">{money(row.cost)}</span>
  )

  const columns: Column<BusinessUsage>[] = [
    {
      id: "name",
      header: tAdmin("business"),
      sortable: true,
      cell: (row) => (
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <BusinessLink business={row} />
          {spike(row)}
        </span>
      ),
    },
    {
      id: "plan",
      header: tPlatform("businesses.columns.plan"),
      wide: true,
      cell: ({ plan }) => tPlatform(`plan.${plan}`),
    },
    {
      id: "assistant",
      header: t("assistant"),
      sortable: true,
      align: "end",
      cell: assistant,
    },
    {
      id: "messages",
      header: t("messages"),
      sortable: true,
      align: "end",
      cell: ({ messages }) => format.number(messages),
    },
    {
      id: "storage",
      header: t("storage"),
      sortable: true,
      wide: true,
      align: "end",
      cell: ({ storage }) =>
        t("gigabytes", { size: Math.round(storage / 100) / 10 }),
    },
    {
      id: "cost",
      header: t("cost"),
      sortable: true,
      align: "end",
      cell: cost,
    },
  ]

  return (
    <>
      <PageHeader title={t("title")} description={t("text")} />
      <FigureCards
        items={[
          {
            icon: AiIcon,
            label: t("assistant"),
            value: data && format.number(data.assistant),
          },
          {
            icon: WhatsAppIcon,
            label: t("messages"),
            value: data && format.number(data.messages),
          },
          {
            icon: EmailIcon,
            label: t("emails"),
            value: data && format.number(data.emails),
          },
          {
            icon: MoneyIcon,
            label: t("cost"),
            value: data && money(data.cost),
          },
        ]}
      />
      <ListView
        query={usage}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: usageViews.map((view) => ({
            value: view,
            label: t(`views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "plan",
            label: tPlatform("businesses.columns.plan"),
            values: state.plan,
            options: plans.map((plan) => ({
              value: plan,
              label: tPlatform(`plan.${plan}`),
            })),
          },
        ]}
        columns={columns}
        rowId={({ id }) => id}
        card={(row) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <BusinessLink business={row} />
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[
                    tPlatform(`plan.${row.plan}`),
                    row.assistantLimit > 0 && assistant(row),
                  ]}
                />
              </p>
              {spike(row)}
            </div>
            {cost(row)}
          </div>
        )}
        empty={
          <StateMessage
            icon={ReportsIcon}
            title={t("empty")}
            description={t("emptyHelp")}
          />
        }
      />
    </>
  )
}
