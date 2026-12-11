"use client"

import { type Report } from "@serdeo/contracts/report"
import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { DataTable } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { Person } from "@serdeo/ui/patterns/person"
import { useFormat } from "@/shared/format"

type Team = NonNullable<Report["advanced"]>["team"]

export function TeamFigures({
  team,
  currency,
}: {
  team: Team
  currency: string
}) {
  const t = useTranslations("reports")
  const format = useFormat()
  const money = (minor: number) => format.money(minor, currency)
  const hours = (minutes: number) =>
    t("hours", { hours: Math.round(minutes / 6) / 10 })

  return (
    <Card className="gap-0 overflow-hidden py-0 max-md:-mx-4 max-md:rounded-none max-md:ring-0">
      <DataTable
        rows={team}
        rowId={({ id }) => id}
        columns={[
          {
            id: "name",
            header: t("csv.name"),
            cell: ({ name }) => <Person name={name} />,
          },
          {
            id: "jobs",
            header: t("bookings"),
            align: "end",
            cell: ({ jobs }) => format.number(jobs),
          },
          {
            id: "completed",
            header: t("completed"),
            align: "end",
            cell: ({ completed }) => format.number(completed),
          },
          {
            id: "booked",
            header: t("booked"),
            align: "end",
            cell: ({ booked }) => hours(booked),
          },
          {
            id: "value",
            header: t("workValue"),
            align: "end",
            cell: ({ value }) => (
              <span className="font-medium tabular-nums">{money(value)}</span>
            ),
          },
        ]}
        card={({ name, completed, booked, value }) => (
          <div className="flex items-center justify-between gap-3">
            <Person
              name={name}
              note={
                <Dots
                  items={[
                    t("completedJobs", { count: completed }),
                    hours(booked),
                  ]}
                />
              }
            />
            <span className="font-medium tabular-nums">{money(value)}</span>
          </div>
        )}
      />
    </Card>
  )
}
