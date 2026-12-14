"use client"

import { type Localized } from "@serdeo/contracts/fields"
import { useLocale } from "next-intl"
import { useMemo } from "react"

import {
  addDays,
  formatAgo,
  formatChange,
  formatCountry,
  formatDate,
  formatClock,
  formatMoment,
  formatMoney,
  formatNumber,
  formatPercent,
  formatTime,
  todayIn,
} from "@serdeo/i18n/format"
import { useTimeZone } from "@/shared/auth"

/** Dates, times and money in the user's language and the time zone of the business. */
export function useFormat() {
  const locale = useLocale()
  const timeZone = useTimeZone()

  return useMemo(
    () => ({
      money: (minor: number, currency: string) =>
        formatMoney(minor, currency, locale),
      shortMoney: (minor: number, currency: string) =>
        formatMoney(minor, currency, locale, { short: true }),
      number: (value: number) => formatNumber(value, locale),
      percent: (rate: number) => formatPercent(rate, locale),
      /** Growth against an earlier period, or nothing when there was none. */
      change: (now: number, before: number) =>
        before ? formatChange(now / before - 1, locale) : undefined,
      date: (day: string, options?: Intl.DateTimeFormatOptions) =>
        formatDate(day, locale, options),
      time: (minutes: number) => formatTime(minutes, locale),
      moment: (moment: string) => formatMoment(moment, locale, timeZone),
      /** Only the time of a moment, such as an arrival. */
      clock: (moment: string) => formatClock(moment, locale, timeZone),
      /** "5 min. ago". Changes with time, so the page and the server may differ by a minute. */
      ago: (moment: string) => formatAgo(moment, locale, timeZone),
      today: () => todayIn(timeZone),
      /** The calendar day of a moment, in the time zone of the business. */
      dayOf: (moment: string) => todayIn(timeZone, new Date(moment)),
      addDays,
      country: (code: string) => formatCountry(code, locale),
      /** A name the business wrote in both languages. */
      name: (text: Localized) => text[locale] || text.en,
    }),
    [locale, timeZone],
  )
}
