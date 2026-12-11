import { type SearchParams } from "nuqs/server"

import { jobQueries } from "@/entities/job"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { catalogQueries } from "@/shared/catalog"
import { pageTitle } from "@/shared/i18n/index.server"
import { todayIn, weekOf } from "@serdeo/i18n/format"
import { loadCalendarParams } from "../model/params"
import { CalendarView } from "./calendar-view"

export const generateMetadata = pageTitle("calendar.title")

export async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const { timeZone } = await requirePermission("job.view")
  const { day } = await loadCalendarParams(searchParams)
  const shown = day?.toISOString().slice(0, 10) ?? todayIn(timeZone)

  return (
    <Prefetch
      queries={[
        jobQueries.week(weekOf(shown, true)[0] ?? shown),
        catalogQueries.technicians,
      ]}
    >
      <CalendarView />
    </Prefetch>
  )
}
