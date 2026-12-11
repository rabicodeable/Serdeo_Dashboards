"use client"

import { cn } from "cn"
import { type ReactNode } from "react"

import { Checkbox } from "@serdeo/ui/components/checkbox"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import { ChevronDownIcon, ChevronUpIcon } from "@serdeo/ui/icons"
import { useUi } from "./ui-provider"

export type Sort = { by: string; desc: boolean }

export type Column<Row> = {
  id: string
  header: string
  cell: (row: Row) => ReactNode
  sortable?: boolean
  /** Numbers and money line up at the end. */
  align?: "end"
  /** Less important: hidden on tablets, where the table would not fit. */
  wide?: boolean
}

type DataTableProps<Row> = {
  columns: Column<Row>[]
  rows: Row[]
  rowId: (row: Row) => string
  /** How a row looks on a phone. */
  card: (row: Row) => ReactNode
  sort?: Sort
  onSort?: (sort: Sort) => void
  selected?: readonly string[]
  onSelect?: (ids: string[]) => void
  /** New rows are on the way. The old ones stay, so the page never jumps. */
  refreshing?: boolean
}

/** Put on the link in the first column or card: the whole row opens it. */
export const rowLink =
  "font-semibold outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"

/** Sits above the row link, so it can be pressed by itself. */
export const aboveRowLink = "relative z-10"

/** Sorting, searching and paging happen on the server. This only draws. */
export function DataTable<Row>({
  columns,
  rows,
  rowId,
  card,
  sort,
  onSort,
  selected = [],
  onSelect,
  refreshing = false,
}: DataTableProps<Row>) {
  const { labels } = useUi()
  const ids = rows.map(rowId)
  const all = ids.length > 0 && ids.every((id) => selected.includes(id))

  const toggle = (id: string) =>
    onSelect?.(
      selected.includes(id)
        ? selected.filter((other) => other !== id)
        : [...selected, id],
    )

  return (
    <div className="relative" aria-busy={refreshing}>
      {refreshing && (
        <span className="absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden">
          <span className="absolute inset-y-0 w-1/3 animate-progress bg-primary" />
        </span>
      )}

      <ul className="divide-y md:hidden">
        {rows.map((row) => (
          <li
            key={rowId(row)}
            className="relative px-4 py-3.5 transition-colors active:bg-muted"
          >
            {card(row)}
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-start">
          <thead className="bg-muted/60 text-[0.8125rem] text-muted-foreground">
            <tr>
              {onSelect && (
                <th scope="col" className="w-10 ps-4">
                  <Checkbox
                    aria-label={labels.selectAll}
                    checked={all}
                    indeterminate={!all && selected.length > 0}
                    onCheckedChange={() => onSelect(all ? [] : ids)}
                  />
                </th>
              )}
              {columns.map((column) => (
                <HeaderCell
                  key={column.id}
                  column={column}
                  sort={sort}
                  onSort={onSort}
                />
              ))}
            </tr>
          </thead>
          <tbody
            className={cn("transition-opacity", refreshing && "opacity-60")}
          >
            {rows.map((row) => {
              const id = rowId(row)
              return (
                <tr
                  key={id}
                  data-selected={selected.includes(id)}
                  className="relative border-t transition-colors hover:bg-muted/60 data-[selected=true]:bg-accent/50"
                >
                  {onSelect && (
                    <td className="w-10 ps-4">
                      <Checkbox
                        aria-label={labels.selectRow}
                        checked={selected.includes(id)}
                        onCheckedChange={() => toggle(id)}
                        className={aboveRowLink}
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(
                        "h-15 px-3 whitespace-nowrap lg:px-4",
                        column.wide && "max-lg:hidden",
                        column.align === "end" && "text-end",
                      )}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function HeaderCell<Row>({
  column,
  sort,
  onSort,
}: {
  column: Column<Row>
  sort?: Sort
  onSort?: (sort: Sort) => void
}) {
  const active = sort?.by === column.id ? sort : undefined
  const Arrow = active?.desc ? ChevronDownIcon : ChevronUpIcon

  return (
    <th
      scope="col"
      aria-sort={active && (active.desc ? "descending" : "ascending")}
      className={cn(
        "h-10 px-3 text-start font-medium whitespace-nowrap lg:px-4",
        column.wide && "max-lg:hidden",
        column.align === "end" && "text-end",
      )}
    >
      {column.sortable && onSort ? (
        <button
          type="button"
          onClick={() =>
            onSort({ by: column.id, desc: active ? !active.desc : false })
          }
          className={cn(
            "inline-flex items-center gap-1 rounded align-middle outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
            // The arrow goes first, so the words line up with the numbers below
            column.align === "end" && "flex-row-reverse",
          )}
        >
          {column.header}
          <Arrow className={cn("size-3.5", !active && "opacity-0")} />
        </button>
      ) : (
        column.header
      )}
    </th>
  )
}

/** The same shape as the table, so nothing moves when the rows arrive. */
export function DataTableSkeleton({ columns = 6 }: { columns?: number }) {
  const { labels } = useUi()

  return (
    <div aria-busy="true">
      <span role="status" className="sr-only">
        {labels.loading}
      </span>
      <div className="hidden h-10 bg-muted/60 md:block" />
      <div className="divide-y md:border-t">
        {Array.from({ length: 8 }, (_, row) => (
          <div
            key={row}
            className="flex h-26 items-center gap-4 px-4 md:h-15 md:gap-8"
          >
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-3 w-20" />
            </div>
            {Array.from({ length: columns - 2 }, (_, cell) => (
              <Skeleton key={cell} className="hidden h-3.5 flex-1 md:block" />
            ))}
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
