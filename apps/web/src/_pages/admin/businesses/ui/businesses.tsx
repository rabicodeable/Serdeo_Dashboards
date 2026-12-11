"use client"

import {
  businessStatuses,
  businessViews,
  plans,
  type Business,
} from "@serdeo/contracts/platform"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { BusinessIcon } from "@serdeo/ui/icons"
import { Dots } from "@serdeo/ui/patterns/dots"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { Avatar } from "@serdeo/ui/patterns/person"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { businessQueries, BusinessStatusBadge } from "@/entities/business"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { routes } from "@/shared/routes"
import { businessParams } from "../model/params"

export function Businesses() {
  const t = useTranslations("platform")
  const format = useFormat()
  const [state, change] = useListState(businessParams)
  const businesses = useQuery(businessQueries.list(state))

  const monthly = (business: Business) => (
    <span className="font-medium tabular-nums">
      {format.money(business.monthly, "USD")}
    </span>
  )

  const columns: Column<Business>[] = [
    {
      id: "name",
      header: t("businesses.columns.name"),
      sortable: true,
      cell: (business) => (
        <span className="flex items-center gap-2.5">
          <Avatar name={business.name.en} />
          <span className="min-w-0">
            <Link href={routes.business(business.id)} className={rowLink}>
              {format.name(business.name)}
            </Link>
            <span className="block text-[0.8125rem] text-muted-foreground">
              {business.owner}
            </span>
          </span>
        </span>
      ),
    },
    {
      id: "country",
      header: t("businesses.columns.country"),
      cell: (business) => format.country(business.country),
    },
    {
      id: "plan",
      header: t("businesses.columns.plan"),
      cell: (business) => t(`plan.${business.plan}`),
    },
    {
      id: "status",
      header: t("businesses.columns.status"),
      cell: (business) => <BusinessStatusBadge status={business.status} />,
    },
    {
      id: "joined",
      header: t("businesses.columns.joined"),
      wide: true,
      sortable: true,
      cell: (business) => format.date(business.joined),
    },
    {
      id: "monthly",
      header: t("businesses.columns.monthly"),
      sortable: true,
      align: "end",
      cell: monthly,
    },
  ]

  return (
    <>
      <PageHeader title={t("businesses.title")} />
      <ListView
        query={businesses}
        state={state}
        onChange={change}
        views={{
          label: t("businesses.views.label"),
          options: businessViews.map((view) => ({
            value: view,
            label: t(`businesses.views.${view}`),
          })),
        }}
        searchPlaceholder={t("businesses.search")}
        filters={[
          {
            id: "status",
            label: t("businesses.columns.status"),
            values: state.status,
            options: businessStatuses.map((status) => ({
              value: status,
              label: t(`status.${status}`),
            })),
          },
          {
            id: "plan",
            label: t("businesses.columns.plan"),
            values: state.plan,
            options: plans.map((plan) => ({
              value: plan,
              label: t(`plan.${plan}`),
            })),
          },
        ]}
        columns={columns}
        rowId={(business) => business.id}
        card={(business) => (
          <div className="flex items-start gap-3">
            <Avatar name={business.name.en} />
            <div className="min-w-0 flex-1">
              <Link href={routes.business(business.id)} className={rowLink}>
                {format.name(business.name)}
              </Link>
              <p className="truncate text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[
                    format.country(business.country),
                    t(`plan.${business.plan}`),
                  ]}
                />
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <BusinessStatusBadge status={business.status} />
              {monthly(business)}
            </div>
          </div>
        )}
        empty={
          <StateMessage
            icon={BusinessIcon}
            title={t("businesses.empty")}
            description={t("businesses.emptyHelp")}
          />
        }
      />
    </>
  )
}
