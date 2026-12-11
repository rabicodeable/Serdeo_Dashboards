"use client"

import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import { FilterPill } from "@serdeo/ui/patterns/filter-pill"
import { SearchInput } from "@serdeo/ui/patterns/search-input"

export type Filter = {
  /** Name of the value in the address. */
  id: string
  label: string
  options: readonly { value: string; label: string }[]
  values: readonly string[]
}

type Change = (patch: Record<string, unknown>) => void

/** Whether search or filters hide some rows, and how to show them all again. */
export function narrowing(q: string, filters: Filter[], onChange: Change) {
  const used = filters.filter(({ values }) => values.length > 0)
  return {
    used,
    narrowed: Boolean(q || used.length),
    clearAll: () =>
      onChange({
        q: null,
        ...Object.fromEntries(used.map(({ id }) => [id, null])),
      }),
  }
}

/** Search and filter pills above a list or a board. */
export function ListToolbar({
  q,
  onChange,
  searchPlaceholder,
  filters = [],
  busy,
}: {
  q: string
  onChange: Change
  searchPlaceholder: string
  filters?: Filter[]
  busy?: boolean
}) {
  const t = useTranslations("common.list")
  const { used, clearAll } = narrowing(q, filters, onChange)

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <SearchInput
        value={q}
        onChange={(value) => onChange({ q: value || null })}
        placeholder={searchPlaceholder}
        busy={busy}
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
  )
}
