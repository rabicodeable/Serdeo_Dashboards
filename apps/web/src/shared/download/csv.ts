type Cell = string | number

/**
 * Text that starts like a formula would run in Excel, so it gets a quote in front.
 * Customers write some of this text, and it must never do anything.
 */
const toCell = (cell: Cell) => {
  if (typeof cell === "number") return String(cell)
  const safe = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell
  return `"${safe.replaceAll('"', '""')}"`
}

export const toCsv = (rows: Cell[][]) =>
  rows.map((row) => row.map(toCell).join(",")).join("\r\n")

/** Saves a table as a file. The mark at the start lets Excel read Arabic. */
export function downloadCsv(name: string, rows: Cell[][]) {
  const file = new Blob([`\uFEFF${toCsv(rows)}`], {
    type: "text/csv;charset=utf-8",
  })
  const url = URL.createObjectURL(file)
  const link = document.createElement("a")
  link.href = url
  link.download = `${name}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
