import { pageSize } from "@serdeo/contracts/list"
import { type Context } from "hono"

type Rules<Row> = {
  /** Which rows each tab shows. */
  views: Record<string, (row: Row) => boolean>
  search: (row: Row) => (string | undefined)[]
  /** The first one is the default. */
  sorts: Record<string, (row: Row) => string | number>
  filters?: Record<string, (row: Row) => string>
}

/** View, search, filter, sort and page: the same for every list. */
export function answerList<Row>(
  c: Context,
  rows: Row[],
  { views, search, sorts, filters = {} }: Rules<Row>,
) {
  const words = (c.req.query("q") ?? "").trim().toLowerCase()
  const inView = views[c.req.query("view") ?? "all"] ?? (() => true)
  const key = sorts[c.req.query("sort") ?? ""] ?? Object.values(sorts)[0]
  const direction = c.req.query("desc") === "false" ? 1 : -1
  const page = Math.max(1, Number(c.req.query("page")) || 1)

  const found = rows
    .filter(inView)
    .filter((row) =>
      search(row).some((value) => value?.toLowerCase().includes(words)),
    )
    .filter((row) =>
      Object.entries(filters).every(([name, read]) => {
        const wanted = c.req.queries(name) ?? []
        return !wanted.length || wanted.includes(read(row))
      }),
    )
    .sort((a, b) => {
      const [x, y] = [key?.(a) ?? 0, key?.(b) ?? 0]
      return (x > y ? 1 : x < y ? -1 : 0) * direction
    })

  return c.json({
    items: found.slice((page - 1) * pageSize, page * pageSize),
    total: found.length,
    counts: Object.fromEntries(
      Object.entries(views).map(([view, test]) => [
        view,
        rows.filter(test).length,
      ]),
    ),
  })
}
