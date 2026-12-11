import { expect, it } from "vitest"

import { toCsv } from "./csv"

it("keeps commas and quotes, and stops formulas", () => {
  expect(
    toCsv([
      ["Name", "Paid"],
      ['Ali "Plumber", Inc', 12.5],
      ["=HYPERLINK(1)", -3],
    ]),
  ).toBe('"Name","Paid"\r\n"Ali ""Plumber"", Inc",12.5\r\n"\'=HYPERLINK(1)",-3')
})
