import { expect, it } from "vitest"

import { toAmount, toText } from "./amount"

it("reads what people type", () => {
  expect(toAmount("1,250.5", 2)).toBe(125_050)
  expect(toAmount("12.900", 3)).toBe(12_900)
  expect(toAmount("١٢٫٥", 2)).toBe(1250)
  expect(toAmount("", 2)).toBeNull()
})

it("refuses what is not an amount", () => {
  for (const text of ["abc", "-5", "1.234", "1.2.3", "1,25"]) {
    expect(toAmount(text, 2)).toBeNaN()
  }
})

it("shows an amount without useless zeros", () => {
  expect(toText(125_050, 2)).toBe("1250.50")
  expect(toText(10_000, 2)).toBe("100")
  expect(toText(null, 2)).toBe("")
})
