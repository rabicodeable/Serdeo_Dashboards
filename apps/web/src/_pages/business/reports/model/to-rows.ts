import { type Report } from "@serdeo/contracts/report"

import { currencyDecimals } from "@serdeo/i18n/format"

/** One row for each day, or for each person, ready for a spreadsheet. */
export function toRows(
  { days, advanced, currency }: Report,
  tab: "money" | "bookings" | "team" | "customers",
  headers: Record<
    "date" | "name" | "income" | "bookings" | "completed",
    string
  >,
): (string | number)[][] {
  const amount = (minor: number) => minor / 10 ** currencyDecimals(currency)
  const income = `${headers.income} (${currency})`

  switch (tab) {
    case "money":
      return [
        [headers.date, income],
        ...days.map((day) => [day.date, amount(day.income)]),
      ]
    case "bookings":
      return [
        [headers.date, headers.bookings],
        ...days.map((day) => [day.date, day.bookings]),
      ]
    case "team":
      return [
        [headers.name, headers.bookings, headers.completed, income],
        ...(advanced?.team ?? []).map((person) => [
          person.name,
          person.jobs,
          person.completed,
          amount(person.value),
        ]),
      ]
    case "customers":
      return [
        [headers.name, income],
        ...(advanced?.topCustomers ?? []).map(({ name, value }) => [
          name,
          amount(value),
        ]),
      ]
  }
}
