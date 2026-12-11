/*
 * A calendar day is kept as "2026-12-31", never as a Date, so a time zone cannot move it.
 * Date objects are used only to talk to the calendar component.
 */

export const toIsoDate = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-")

export function fromIsoDate(value: string) {
  const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) ?? []
  return year
    ? new Date(Number(year), Number(month) - 1, Number(day))
    : undefined
}
