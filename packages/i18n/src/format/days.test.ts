import { expect, it } from "vitest"

import { addDays, weekOf } from "./days"

it("moves over the end of a month and a year", () => {
  expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
  expect(addDays("2028-03-01", -1)).toBe("2028-02-29")
})

it("starts the week on the right day", () => {
  expect(weekOf("2026-12-13", false)[0]).toBe("2026-12-07")
  expect(weekOf("2026-12-13", true)[0]).toBe("2026-12-13")
  expect(weekOf("2026-12-13", true)).toHaveLength(7)
})
