/** Cells that our own export protected with a quote get it taken off again. */
const unprotect = (cell: string) =>
  /^'[=+\-@]/.test(cell) ? cell.slice(1) : cell

/** Commas, semicolons (Excel in some countries) or tabs (rows pasted from a spreadsheet). */
function separatorOf(text: string) {
  const line = text.slice(0, text.indexOf("\n") >>> 0)
  const count = (mark: string) => line.split(mark).length
  return [",", ";", "\t"].reduce((best, mark) =>
    count(mark) > count(best) ? mark : best,
  )
}

/**
 * Reads a CSV file into rows of cells. Quotes may hold commas, quotes and new lines.
 * Empty rows are left out.
 */
export function readCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "")
  const separator = separatorOf(source)
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false

  const endCell = () => {
    row.push(unprotect(cell.trim()))
    cell = ""
  }
  const endRow = () => {
    endCell()
    if (row.some(Boolean)) rows.push(row)
    row = []
  }

  for (let index = 0; index < source.length; index++) {
    const char = source[index]
    if (quoted) {
      if (char !== '"') cell += char
      else if (source[index + 1] === '"') cell += source[++index]
      else quoted = false
    } else if (char === '"' && !cell.trim()) {
      quoted = true
      cell = ""
    } else if (char === separator) {
      endCell()
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") index++
      endRow()
    } else {
      cell += char
    }
  }
  if (cell || row.length) endRow()
  return rows
}
