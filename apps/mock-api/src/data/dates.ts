/** A local calendar day, some days from today. */
export function dayFromToday(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-")
}

/** A moment on that day, as the API sends it. */
export const momentOn = (day: string, minutes: number) =>
  new Date(
    new Date(`${day}T00:00:00`).getTime() + minutes * 60_000,
  ).toISOString()

export const addDays = (day: string, days: number) =>
  new Date(Date.parse(day) + days * 86_400_000).toISOString().slice(0, 10)
