"use client"

import { customerViews, type Customer } from "@serdeo/contracts/customer"
import { sources } from "@serdeo/contracts/source"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { CustomersIcon, UploadIcon } from "@serdeo/ui/icons"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Avatar } from "@serdeo/ui/patterns/person"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { customerQueries } from "@/entities/customer"
import { EditCustomer } from "@/features/edit-customer"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { routes } from "@/shared/routes"
import { LinkButton } from "@/shared/ui"
import { customerParams } from "../model/params"

export function Customers() {
  const t = useTranslations("customers")
  const tSource = useTranslations("jobs.source")
  const can = useCan()
  const format = useFormat()
  const [state, change] = useListState(customerParams)
  const customers = useQuery(customerQueries.list(state))

  const identity = (customer: Customer) => (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar name={customer.name} />
      <span className="min-w-0">
        <Link href={routes.customer(customer.id)} className={rowLink}>
          {customer.name}
        </Link>
        <span className="block truncate text-[0.8125rem] text-muted-foreground">
          <bdi dir="ltr">{customer.phone}</bdi>
        </span>
      </span>
    </span>
  )

  const owed = (customer: Customer) => (
    <span
      className={
        customer.owed
          ? "font-semibold text-[#8a4b00] tabular-nums"
          : "text-muted-foreground tabular-nums"
      }
    >
      {format.money(customer.owed, customer.currency)}
    </span>
  )

  const columns: Column<Customer>[] = [
    {
      id: "name",
      header: t("columns.name"),
      sortable: true,
      cell: identity,
    },
    {
      id: "source",
      header: t("columns.source"),
      wide: true,
      cell: (customer) => tSource(customer.source),
    },
    {
      id: "created",
      header: t("columns.created"),
      sortable: true,
      cell: (customer) => format.date(customer.created),
    },
    {
      id: "jobs",
      header: t("columns.jobs"),
      sortable: true,
      align: "end",
      cell: (customer) => format.number(customer.jobs),
    },
    { id: "owed", header: t("columns.owed"), align: "end", cell: owed },
    {
      id: "paid",
      header: t("columns.paid"),
      sortable: true,
      align: "end",
      cell: (customer) => (
        <span className="font-medium tabular-nums">
          {format.money(customer.paid, customer.currency)}
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t("title")}
        actions={
          can("customer.manage") && (
            <>
              <LinkButton href={routes.importCustomers} variant="outline">
                <UploadIcon />
                <span className="max-sm:sr-only">{t("import.button")}</span>
              </LinkButton>
              <div className="max-md:hidden">
                <EditCustomer />
              </div>
            </>
          )
        }
      />
      <ListView
        query={customers}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: customerViews.map((view) => ({
            value: view,
            label: t(`views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "source",
            label: t("columns.source"),
            values: state.source,
            options: sources.map((source) => ({
              value: source,
              label: tSource(source),
            })),
          },
        ]}
        columns={columns}
        rowId={(customer) => customer.id}
        card={(customer) => (
          <div className="flex items-center justify-between gap-3">
            {identity(customer)}
            {customer.owed > 0 && (
              <span className="text-end text-[0.8125rem]">
                {owed(customer)}
                <span className="block text-muted-foreground">
                  {t("columns.owed")}
                </span>
              </span>
            )}
          </div>
        )}
        empty={
          <StateMessage
            icon={CustomersIcon}
            title={t("empty")}
            description={t("emptyHelp")}
            action={
              can("customer.manage") && (
                <div className="flex flex-wrap justify-center gap-2">
                  <EditCustomer />
                  <LinkButton href={routes.importCustomers} variant="outline">
                    <UploadIcon />
                    {t("import.button")}
                  </LinkButton>
                </div>
              )
            }
          />
        }
      />
      {can("customer.manage") && (
        <FloatingAction>
          <EditCustomer />
        </FloatingAction>
      )}
    </>
  )
}
