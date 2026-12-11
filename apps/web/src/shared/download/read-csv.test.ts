import { describe, expect, it } from "vitest"

import { toCsv } from "./csv"
import { readCsv } from "./read-csv"

describe("readCsv", () => {
  it("reads quotes, commas and new lines inside a cell", () => {
    const text =
      '\uFEFFName,Note\r\n"Lopez, Maria","Said ""hi""\nthen left"\r\n\r\n'
    expect(readCsv(text)).toEqual([
      ["Name", "Note"],
      ["Lopez, Maria", 'Said "hi"\nthen left'],
    ])
  })

  it("reads rows pasted from a spreadsheet and files with semicolons", () => {
    expect(readCsv("a\tb\n1\t2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ])
    expect(readCsv("a;b\n1;2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ])
  })

  it("reads back what the app exports", () => {
    const rows = [["أحمد", "+96550001122", "=SUM(A1)"]]
    expect(readCsv(toCsv(rows))).toEqual(rows)
  })
})
