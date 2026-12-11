"use client"

import { type Job } from "@serdeo/contracts/job"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { addDays, weekOf } from "@serdeo/i18n/format"
import { Button } from "@serdeo/ui/components/button"
import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import { ChevronLeftIcon, ChevronRightIcon } from "@serdeo/ui/icons"
import { IconButton } from "@serdeo/ui/patterns/icon-button"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Segmented } from "@serdeo/ui/patterns/segmented"
import { jobQueries } from "@/entities/job"
import { CreateJob } from "@/features/create-job"
import { useCan } from "@/shared/auth"
import { catalogQueries } from "@/shared/catalog"
import { useFormat } from "@/shared/format"
import { LoadError } from "@/shared/ui"
import { calendarParams, calendarViews } from "../model/params"
import { Agenda } from "./agenda"
import { TimeGrid } from "./time-grid"

export function CalendarView() {
  const t = useTranslations("calendar")
  const can = useCan()
  const format = useFormat()
  const [{ view, day }, setState] = useQueryStates(calendarParams)

  const today = format.today()
  const shown = day?.toISOString().slice(0, 10) ?? today
  const week = weekOf(shown, true)
  const show = (next: string) =>
    void setState({
      day: next === today ? null : new Date(`${next}T00:00:00Z`),
    })

  const jobs = useQuery(jobQueries.week(week[0] ?? shown))
  const technicians = useQuery(catalogQueries.technicians)
  const on = (date: string) => (jobs.data ?? []).filter((j) => j.date === date)

  const step = view === "week" ? 7 : 1
  const short = { month: "short", day: "numeric" } as const
  const period =
    view === "week"
      ? `${format.date(week[0] ?? shown, short)} – ${format.date(week[6] ?? shown, { ...short, year: "numeric" })}`
      : format.date(shown, { dateStyle: "full" })

  const byTechnician = (
    people: readonly { id: string; name: string }[],
    visits: Job[],
  ) => {
    const columns = people.map(({ id, name }) => {
      const own = visits.filter((job) => job.technician?.id === id)
      return { id, title: name, jobs: own }
    })
    const loose = visits.filter((job) => !job.technician)
    return loose.length
      ? [...columns, { id: "", title: t("unassigned"), jobs: loose }]
      : columns
  }

  return (
    <>
      <PageHeader
        title={t("title")}
        actions={
          can("job.manage") && (
            <div className="max-md:hidden">
              <CreateJob date={shown} />
            </div>
          )
        }
      />

      <div className="flex items-center gap-2 max-md:hidden">
        <Button variant="outline" onClick={() => show(today)}>
          {t("today")}
        </Button>
        <IconButton
          icon={ChevronLeftIcon}
          label={t(`previous.${view}`)}
          onClick={() => show(addDays(shown, -step))}
        />
        <IconButton
          icon={ChevronRightIcon}
          label={t(`next.${view}`)}
          onClick={() => show(addDays(shown, step))}
        />
        <h2 aria-live="polite" className="ms-1 me-auto text-base font-semibold">
          {period}
        </h2>
        <Segmented
          label={t("views.label")}
          value={view}
          onChange={(next) => void setState({ view: next })}
          options={calendarViews.map((value) => ({
            value,
            label: t(`views.${value}`),
          }))}
        />
      </div>

      {jobs.isError ? (
        <Card className="py-0">
          <LoadError query={jobs} />
        </Card>
      ) : (
        <>
          <div className="md:hidden">
            <Agenda
              week={week}
              shown={shown}
              today={today}
              loading={!jobs.data}
              jobsOn={on}
              onShow={show}
            />
          </div>
          <div className="max-md:hidden">
            {!jobs.data ? (
              <Skeleton className="h-150 rounded-xl" />
            ) : view === "week" ? (
              <TimeGrid
                columns={week.map((date) => ({
                  id: date,
                  title: format.date(date, {
                    weekday: "short",
                    day: "numeric",
                  }),
                  active: date === today,
                  jobs: on(date),
                }))}
                onColumn={(date) => {
                  show(date)
                  void setState({ view: "day" })
                }}
              />
            ) : (
              <TimeGrid
                columns={byTechnician(technicians.data ?? [], on(shown))}
              />
            )}
          </div>
        </>
      )}

      {can("job.manage") && (
        <FloatingAction>
          <CreateJob date={shown} />
        </FloatingAction>
      )}
    </>
  )
}
