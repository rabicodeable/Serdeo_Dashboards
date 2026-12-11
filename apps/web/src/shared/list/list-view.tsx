"use client"

import { type UseQueryResult } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { type ReactNode } from "react"

import { pageSize } from "@serdeo/contracts/list"
import { Button } from "@serdeo/ui/components/button"
import { Card } from "@serdeo/ui/components/card"
import { SearchIcon } from "@serdeo/ui/icons"
import {
  DataTable,
  DataTableSkeleton,
  type Column,
} from "@serdeo/ui/patterns/data-table"
import { FilterPill } from "@serdeo/ui/patterns/filter-pill"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { Pagination } from "@serdeo/ui/patterns/pagination"
import { SearchInput } from "@serdeo/ui/patterns/search-input"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { ViewTabs } from "@serdeo/ui/patterns/view-tabs"
import { LoadError } from "@/shared/ui"
import { type ListState } from "./use-list-state"

type Filter = {
  /** Name of the value in the address. */
  id: string
  label: string
  options: readonly { value: string; label: string }[]
  values: readonly string[]
}

type ListViewProps<Row> = {
  query: UseQueryResult<{
    items: Row[]
    total: number
    counts: Record<string, number>
  }>
  state: ListState
  onChange: (patch: Record<string, unknown>) => void
  /** Leave out when there is only one. */
  views?: { label: string; options: { value: string; label: string }[] }
  searchPlaceholder: string
  filters?: Filter[]
  columns: Column<Row>[]
  rowId: (row: Row) => string
  card: (row: Row) => ReactNode
  /** Shown when the business has no data at all yet. */
  empty: ReactNode
}

/** The whole list template: views, search, filters, table or cards, pages and every state. */
export function ListView<Row>({
  query,
  state,
  onChange,
  views,
  searchPlaceholder,
  filters = [],
  columns,
  rowId,
  card,
  empty,
}: ListViewProps<Row>) {
  const t = useTranslations("common.list")
  const { data, isPlaceholderData } = query

  const used = filters.filter(({ values }) => values.length > 0)
  const narrowed = Boolean(state.q || used.length)
  const clearAll = () =>
    onChange({
      q: null,
      ...Object.fromEntries(used.map(({ id }) => [id, null])),
    })

  if (data && !narrowed && !Object.values(data.counts).some(Boolean)) {
    return <Card className="py-0">{empty}</Card>
  }

  return (
    <div className="flex flex-col gap-4">
      {views && (
        <ViewTabs
          label={views.label}
          value={state.view}
          onChange={(view) => onChange({ view })}
          options={views.options.map((option) => ({
            ...option,
            count: data?.counts[option.value],
          }))}
        />
      )}

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput
          value={state.q}
          onChange={(q) => onChange({ q: q || null })}
          placeholder={searchPlaceholder}
          busy={isPlaceholderData}
        />
        {filters.length > 0 && (
          <div className="-mx-4 no-scrollbar flex items-center gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0">
            {filters.map(({ id, ...filter }) => (
              <FilterPill
                key={id}
                {...filter}
                onChange={(values) => onChange({ [id]: values })}
              />
            ))}
            {used.length > 1 && (
              <Button variant="link" size="sm" onClick={clearAll}>
                {t("clearAll")}
              </Button>
            )}
          </div>
        )}
      </div>

      <Card className="gap-0 overflow-hidden py-0 max-md:-mx-4 max-md:rounded-none max-md:border-x-0 max-md:ring-0">
        {query.isError && !data ? (
          <LoadError query={query} />
        ) : !data ? (
          <DataTableSkeleton columns={columns.length} />
        ) : data.items.length ? (
          <>
            <DataTable
              columns={columns}
              rows={data.items}
              rowId={rowId}
              card={card}
              sort={{ by: state.sort, desc: state.desc }}
              onSort={({ by, desc }) => onChange({ sort: by, desc })}
              refreshing={isPlaceholderData}
            />
            <Pagination
              page={state.page}
              size={pageSize}
              total={data.total}
              onPage={(page) => onChange({ page })}
            />
          </>
        ) : (
          <StateMessage
            icon={SearchIcon}
            tone="neutral"
            title={t("noResults")}
            description={t(narrowed ? "noResultsHelp" : "emptyViewHelp")}
            action={
              narrowed && (
                <Button variant="outline" onClick={clearAll}>
                  {t("clearAll")}
                </Button>
              )
            }
          />
        )}
      </Card>
    </div>
  )
}

export const ListSkeleton = ({ title }: { title: string }) => (
  <>
    <PageHeader title={title} />
    <Card className="py-0 max-md:-mx-4 max-md:rounded-none">
      <DataTableSkeleton />
    </Card>
  </>
)
