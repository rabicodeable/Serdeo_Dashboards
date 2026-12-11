import { locales, type Locale } from "../locales"

/** Formats a calendar day such as 2026-12-31. It has no time zone, so it never moves to another day. */
export const formatDate = (
  isoDate: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" },
) =>
  new Intl.DateTimeFormat(locales[locale].intl, {
    ...options,
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`))
