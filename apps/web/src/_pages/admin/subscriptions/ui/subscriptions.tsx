"use client"

import {
  issueReasons,
  issueStates,
  type SubscriptionIssue,
} from "@serdeo/contracts/operations"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import {
  BusinessIcon,
  RepeatIcon,
  SignOutIcon,
  SubscriptionIcon,
  WarningIcon,
} from "@serdeo/ui/icons"
import { type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { BusinessLink } from "@/entities/business"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { FigureCards } from "@/shared/ui"
import {
  subscriptionFiguresQuery,
  subscriptionsQuery,
} from "../api/subscriptions"
import { subscriptionParams } from "../model/params"

export function Subscriptions() {
  const t = useTranslations("admin.subscriptions")
  const tAdmin = useTranslations("admin")
  const tPlatform = useTranslations("platform")
  const format = useFormat()
  const [state, change] = useListState(subscriptionParams)
  const issues = useQuery(subscriptionsQuery(state))
  const { data } = useQuery(subscriptionFiguresQuery)

  const money = (minor: number) => format.money(minor, "USD")
  const monthly = (issue: SubscriptionIssue) => (
    <span className="font-medium tabular-nums">{money(issue.monthly)}</span>
  )

  const columns: Column<SubscriptionIssue>[] = [
    {
      id: "name",
      header: tAdmin("business"),
      sortable: true,
      cell: (issue) => <BusinessLink business={issue} />,
    },
    {
      id: "plan",
      header: tPlatform("businesses.columns.plan"),
      cell: ({ plan }) => tPlatform(`plan.${plan}`),
    },
    {
      id: "reason",
      header: tAdmin("reasonColumn"),
      cell: ({ reason }) => t(`reason.${reason}`),
    },
    {
      id: "date",
      header: t(`date.${state.view}`),
      sortable: true,
      cell: ({ date }) => format.date(date),
    },
    {
      id: "monthly",
      header: t("monthly"),
      sortable: true,
      align: "end",
      cell: monthly,
    },
  ]

  return (
    <>
      <PageHeader title={t("title")} description={t("text")} />
      <FigureCards
        items={[
          {
            icon: BusinessIcon,
            label: t("paying"),
            value: data && format.number(data.paying),
            note: tPlatform("overview.currency"),
          },
          {
            icon: WarningIcon,
            label: t("pastDue"),
            value: data && format.number(data.pastDue.count),
            note: data && t("perMonth", { amount: money(data.pastDue.amount) }),
            trend: data?.pastDue.count ? "bad" : undefined,
          },
          {
            icon: SignOutIcon,
            label: t("churn"),
            value: data && format.percent(data.churn),
            note: tAdmin("last30"),
          },
          {
            icon: RepeatIcon,
            label: t("conversion"),
            value: data && format.percent(data.conversion),
            note: tAdmin("last30"),
          },
        ]}
      />
      <ListView
        query={issues}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: issueStates.map((view) => ({
            value: view,
            label: t(`views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "reason",
            label: tAdmin("reasonColumn"),
            values: state.reason,
            options: issueReasons.map((reason) => ({
              value: reason,
              label: t(`reason.${reason}`),
            })),
          },
        ]}
        columns={columns}
        rowId={({ id }) => id}
        card={(issue) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <BusinessLink business={issue} />
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[t(`reason.${issue.reason}`), format.date(issue.date)]}
                />
              </p>
            </div>
            {monthly(issue)}
          </div>
        )}
        empty={
          <StateMessage
            icon={SubscriptionIcon}
            title={t("empty")}
            description={t("emptyHelp")}
          />
        }
      />
    </>
  )
}
