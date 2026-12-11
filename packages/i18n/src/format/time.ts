import { locales, type Locale } from "../locales"

/** Minutes after midnight, as people read it: 570 is 9:30 AM. */
export const formatTime = (minutes: number, locale: Locale) =>
  new Intl.DateTimeFormat(locales[locale].intl, {
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(minutes * 60_000))

const sameYear = (moment: string, timeZone: string) =>
  todayIn(timeZone).slice(0, 4) ===
  todayIn(timeZone, new Date(moment)).slice(0, 4)

/** A moment such as 2026-12-31T09:30:00Z, in the time zone of the business. */
export const formatMoment = (
  moment: string,
  locale: Locale,
  timeZone: string,
) =>
  new Intl.DateTimeFormat(locales[locale].intl, {
    year: sameYear(moment, timeZone) ? undefined : "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(new Date(moment))

/** The calendar day it is now in a time zone, as 2026-12-31. */
export const todayIn = (timeZone: string, now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone }).format(now)
