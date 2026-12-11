import { describe, expect, it } from "vitest"

import { formatDate, formatMoney } from "./index"

describe("formatMoney", () => {
  it("uses the number of decimals of each currency", () => {
    expect(formatMoney(12900, "USD", "en")).toBe("$129.00")
    expect(formatMoney(12900, "KWD", "en")).toMatch(/12\.900$/)
    expect(formatMoney(-5, "USD", "en")).toBe("-$0.05")
  })

  it("keeps Western digits in Arabic", () => {
    expect(formatMoney(12900, "SAR", "ar")).toContain("129.00")
  })

  it("refuses fractions of a minor unit", () => {
    expect(() => formatMoney(129.5, "USD", "en")).toThrow(RangeError)
  })
})

describe("formatDate", () => {
  it("keeps the calendar day in every time zone", () => {
    expect(formatDate("2026-12-31", "en")).toBe("Dec 31, 2026")
    expect(formatDate("2026-12-31", "ar")).toContain("2026")
  })
})
