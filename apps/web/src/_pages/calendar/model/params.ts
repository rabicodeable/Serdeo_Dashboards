import { createLoader, parseAsIsoDate, parseAsStringLiteral } from "nuqs/server"

export const calendarViews = ["day", "week"] as const

/** No day in the address means today. */
export const calendarParams = {
  view: parseAsStringLiteral(calendarViews).withDefault("day"),
  day: parseAsIsoDate,
}

export const loadCalendarParams = createLoader(calendarParams)
