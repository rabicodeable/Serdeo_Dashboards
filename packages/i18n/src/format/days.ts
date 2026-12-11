const toDate = (day: string) => new Date(`${day}T00:00:00Z`)

/** Moves a calendar day. No time zone, so summer time cannot skip a day. */
export function addDays(day: string, days: number) {
  const date = toDate(day)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** Seven days from Monday, or from Sunday as the Gulf week starts. */
export function weekOf(day: string, startsOnSunday: boolean) {
  const weekday = toDate(day).getUTCDay()
  const back = startsOnSunday ? weekday : (weekday + 6) % 7
  return Array.from({ length: 7 }, (_, index) => addDays(day, index - back))
}
