/*
 * The only place that decides if a time is free. Every booking uses it:
 * the dashboard, the booking page and the AI assistant.
 */

/** Minutes after midnight: [opens, closes]. */
type Hours = readonly [number, number]

export type Booking = {
  technicianId: string
  date: string
  start: number
  duration: number
  buffer: number
}

export type Worker = {
  id: string
  skills: readonly string[]
  /** Hours by weekday, Sunday is 0. Missing means a day off. */
  hours: Partial<Record<number, Hours>>
  daysOff: readonly string[]
}

export type Calendar = {
  hours: Partial<Record<number, Hours>>
  holidays: readonly string[]
  workers: readonly Worker[]
  bookings: readonly Booking[]
}

type Visit = { skill: string; duration: number; buffer: number }

const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay()

const fits = (hours: Hours | undefined, start: number, end: number) =>
  hours !== undefined && start >= hours[0] && end <= hours[1]

export function isFree(
  calendar: Calendar,
  worker: Worker,
  visit: Visit,
  date: string,
  start: number,
) {
  const end = start + visit.duration
  const day = weekday(date)

  if (calendar.holidays.includes(date) || worker.daysOff.includes(date)) {
    return false
  }
  if (!worker.skills.includes(visit.skill)) return false
  if (!fits(calendar.hours[day], start, end)) return false
  if (!fits(worker.hours[day], start, end)) return false

  return !calendar.bookings.some(
    (booking) =>
      booking.technicianId === worker.id &&
      booking.date === date &&
      start < booking.start + booking.duration + booking.buffer &&
      booking.start < end + visit.buffer,
  )
}

const step = 30

/** Start times on one day, with everyone who is free. `notBefore` hides times that have passed. */
export function findSlots(
  calendar: Calendar,
  visit: Visit,
  date: string,
  notBefore = 0,
) {
  const [opens, closes] = calendar.hours[weekday(date)] ?? [0, 0]
  const slots: { start: number; technicianIds: string[] }[] = []

  for (let start = opens; start + visit.duration <= closes; start += step) {
    if (start < notBefore) continue
    const technicianIds = calendar.workers
      .filter((worker) => isFree(calendar, worker, visit, date, start))
      .map(({ id }) => id)
    if (technicianIds.length) slots.push({ start, technicianIds })
  }
  return slots
}
