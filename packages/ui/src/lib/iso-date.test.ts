import { expect, it } from "vitest"

import { fromIsoDate, toIsoDate } from "./iso-date"

it("keeps the same calendar day both ways", () => {
  for (const day of ["2026-01-01", "2026-12-31", "2028-02-29"]) {
    expect(toIsoDate(fromIsoDate(day) ?? new Date(0))).toBe(day)
  }
})

it("ignores anything that is not a day", () => {
  expect(fromIsoDate("")).toBeUndefined()
  expect(fromIsoDate("31/12/2026")).toBeUndefined()
})
