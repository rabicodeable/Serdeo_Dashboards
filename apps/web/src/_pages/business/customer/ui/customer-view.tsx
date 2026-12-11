"use client"

import { type CustomerDetails } from "@serdeo/contracts/customer"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { JobsIcon, MoneyIcon, PaymentIcon } from "@serdeo/ui/icons"
import { Dots } from "@serdeo/ui/patterns/dots"
import { rowLink } from "@serdeo/ui/patterns/data-table"
import { DetailsList } from "@serdeo/ui/patterns/details-list"
import { ActionBar, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Section } from "@serdeo/ui/patterns/section"
import { StatCard } from "@serdeo/ui/patterns/stat-card"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { customerQueries } from "@/entities/customer"
import { JobStatusBadge } from "@/entities/job"
import { CreateJob } from "@/features/create-job"
import { EditCustomer } from "@/features/edit-customer"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import {
  BackLink,
  ContactButtons,
  DashboardSkeleton,
  LoadError,
} from "@/shared/ui"

export function CustomerView({ id }: { id: string }) {
  const query = useQuery(customerQueries.details(id))

  if (query.data) return <LoadedCustomer customer={query.data} />
  return query.isError ? <LoadError query={query} /> : <DashboardSkeleton />
}

function LoadedCustomer({ customer }: { customer: CustomerDetails }) {
  const t = useTranslations("customers")
  const tSource = useTranslations("jobs.source")
  const can = useCan()
  const format = useFormat()

  const actions = (
    <>
      {can("customer.manage") && <EditCustomer customer={customer} />}
      {can("job.manage") && <CreateJob customerId={customer.id} />}
    </>
  )

  return (
    <>
      <PageHeader
        back={<BackLink href={routes.customers} />}
        title={customer.name}
        description={t("since", { date: format.date(customer.created) })}
        actions={<div className="flex gap-2 max-md:hidden">{actions}</div>}
      />

      <div className="grid items-start gap-4 max-md:pb-16 md:gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 md:gap-6 lg:col-span-2">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            <StatCard
              icon={MoneyIcon}
              label={t("columns.paid")}
              value={format.money(customer.paid, customer.currency)}
            />
            <StatCard
              icon={PaymentIcon}
              label={t("columns.owed")}
              value={format.money(customer.owed, customer.currency)}
            />
            <div className="max-md:hidden">
              <StatCard
                icon={JobsIcon}
                label={t("columns.jobs")}
                value={format.number(customer.jobs)}
              />
            </div>
          </div>

          <Section title={t("history")}>
            {customer.history.length ? (
              <ul className="-my-3 divide-y">
                {customer.history.map((job) => (
                  <li
                    key={job.id}
                    className="relative flex items-center gap-3 py-3"
                  >
                    <span className="min-w-0 flex-1">
                      <Link href={routes.job(job.id)} className={rowLink}>
                        {format.name(job.service.name)}
                      </Link>
                      <span className="block text-[0.8125rem] text-muted-foreground">
                        <Dots items={[format.date(job.date), job.number]} />
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1 md:flex-row-reverse md:items-center md:gap-4">
                      <span className="font-medium tabular-nums md:w-24 md:text-end">
                        {format.money(job.price, job.currency)}
                      </span>
                      <JobStatusBadge status={job.status} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <StateMessage
                icon={JobsIcon}
                tone="neutral"
                title={t("noHistory")}
                description={t("noHistoryHelp")}
              />
            )}
          </Section>
        </div>

        <div className="max-lg:order-first">
          <Section title={t("contact")}>
            <ContactButtons phone={customer.phone} />
            <div className="mt-5">
              <DetailsList
                items={[
                  {
                    label: t("phone"),
                    value: <bdi dir="ltr">{customer.phone}</bdi>,
                  },
                  { label: t("email"), value: customer.email },
                  { label: t("address"), value: customer.address },
                  {
                    label: t("columns.source"),
                    value: tSource(customer.source),
                  },
                  { label: t("notes"), value: customer.notes },
                ]}
              />
            </div>
          </Section>
        </div>
      </div>

      {(can("customer.manage") || can("job.manage")) && (
        <ActionBar>{actions}</ActionBar>
      )}
    </>
  )
}
