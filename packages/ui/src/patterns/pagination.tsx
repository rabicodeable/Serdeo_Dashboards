"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "@serdeo/ui/icons"
import { IconButton } from "./icon-button"
import { useUi } from "./ui-provider"

export function Pagination({
  page,
  size,
  total,
  onPage,
}: {
  /** Starts at 1. */
  page: number
  size: number
  total: number
  onPage: (page: number) => void
}) {
  const { labels } = useUi()

  return (
    <nav
      aria-label={labels.pages}
      className="flex items-center justify-between gap-3 border-t px-4 py-2 text-[0.8125rem] text-muted-foreground"
    >
      <span>
        {labels.range(
          (page - 1) * size + 1,
          Math.min(page * size, total),
          total,
        )}
      </span>
      <span className="flex gap-1">
        <IconButton
          icon={ChevronLeftIcon}
          label={labels.previous}
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        />
        <IconButton
          icon={ChevronRightIcon}
          label={labels.next}
          disabled={page * size >= total}
          onClick={() => onPage(page + 1)}
        />
      </span>
    </nav>
  )
}
