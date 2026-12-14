"use client"

import { jobStatuses, jobViews, type Job } from "@serdeo/contracts/job"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { JobsIcon, TrackingIcon } from "@serdeo/ui/icons"
import { Dots } from "@serdeo/ui/patterns/dots"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Person } from "@serdeo/ui/patterns/person"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { catalogQueries } from "@/shared/catalog"
import { jobQueries, JobStatusBadge } from "@/entities/job"
import { CreateJob } from "@/features/create-job"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { routes } from "@/shared/routes"
import { LinkButton } from "@/shared/ui"
import { jobParams } from "../model/params"

export function Jobs() {
  const t = useTranslations("jobs")
  const tracking = useTranslations("tracking")
  const can = useCan()
  const format = useFormat()
  const [state, change] = useListState(jobParams)
  const jobs = useQuery(jobQueries.list(state))
  const technicians = useQuery(catalogQueries.technicians)

  const day = (job: Job) =>
    format.date(job.date, { month: "short", day: "numeric", weekday: "short" })

  const columns: Column<Job>[] = [
    {
      id: "number",
      header: t("columns.number"),
      sortable: true,
      cell: (job) => (
        <Link href={routes.job(job.id)} className={rowLink}>
          {job.number}
        </Link>
      ),
    },
    {
      id: "customer",
      header: t("columns.customer"),
      sortable: true,
      cell: (job) => (
        <Person name={job.customer.name} note={format.name(job.service.name)} />
      ),
    },
    {
      id: "date",
      header: t("columns.date"),
      sortable: true,
      cell: (job) => (
        <span className="whitespace-nowrap">
          {day(job)}
          <span className="block text-[0.8125rem] text-muted-foreground">
            {format.time(job.start)}
          </span>
        </span>
      ),
    },
    {
      id: "technician",
      header: t("columns.technician"),
      wide: true,
      cell: (job) =>
        job.technician?.name ?? (
          <span className="text-muted-foreground">{t("nobody")}</span>
        ),
    },
    {
      id: "status",
      header: t("columns.status"),
      cell: (job) => (
        <span className="flex flex-wrap gap-1.5">
          <JobStatusBadge status={job.status} />
          {job.urgent && <StatusBadge tone="red">{t("urgent")}</StatusBadge>}
        </span>
      ),
    },
    {
      id: "amount",
      header: t("columns.amount"),
      sortable: true,
      align: "end",
      cell: (job) => (
        <span className="font-medium tabular-nums">
          {format.money(job.price, job.currency)}
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t("title")}
        actions={
          <>
            {can("tracking.view") && (
              <LinkButton href={routes.tracking} variant="outline">
                <TrackingIcon />
                {tracking("title")}
              </LinkButton>
            )}
            {can("job.manage") && (
              <div className="max-md:hidden">
                <CreateJob />
              </div>
            )}
          </>
        }
      />
      <ListView
        query={jobs}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: jobViews.map((view) => ({
            value: view,
            label: t(`views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "status",
            label: t("columns.status"),
            values: state.status,
            options: jobStatuses.map((status) => ({
              value: status,
              label: t(`status.${status}`),
            })),
          },
          {
            id: "technician",
            label: t("columns.technician"),
            values: state.technician,
            options: (technicians.data ?? []).map(({ id, name }) => ({
              value: id,
              label: name,
            })),
          },
        ]}
        columns={columns}
        rowId={(job) => job.id}
        card={(job) => (
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <Link href={routes.job(job.id)} className={rowLink}>
                {job.customer.name}
              </Link>
              <p className="truncate text-muted-foreground">
                {format.name(job.service.name)}
              </p>
              <p className="mt-1 text-[0.8125rem] text-muted-foreground">
                <Dots items={[day(job), format.time(job.start)]} />
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <JobStatusBadge status={job.status} />
              <span className="font-semibold tabular-nums">
                {format.money(job.price, job.currency)}
              </span>
              {job.urgent && (
                <StatusBadge tone="red">{t("urgent")}</StatusBadge>
              )}
            </div>
          </div>
        )}
        empty={
          <StateMessage
            icon={JobsIcon}
            title={t("empty")}
            description={t("emptyHelp")}
            action={can("job.manage") && <CreateJob />}
          />
        }
      />
      {can("job.manage") && (
        <FloatingAction>
          <CreateJob />
        </FloatingAction>
      )}
    </>
  )
}
