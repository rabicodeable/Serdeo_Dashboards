"use client"

import { useTranslations } from "next-intl"
import { useSyncExternalStore } from "react"

import { SearchIcon } from "@serdeo/ui/icons"
import { openSearch } from "../model/open-search"

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform)
/** The platform never changes while the page is open. */
const subscribe = () => () => undefined

/** Looks like a search field. Opens the search menu. */
export function SearchButton({ className }: { className?: string }) {
  const t = useTranslations("search")
  const mac = useSyncExternalStore(subscribe, isMac, () => false)

  return (
    <button
      type="button"
      onClick={openSearch}
      aria-keyshortcuts={mac ? "Meta+K" : "Control+K"}
      className={className}
    >
      <SearchIcon />
      <span className="flex-1 truncate text-start max-lg:sr-only">
        {t("open")}
      </span>
      <kbd
        aria-hidden="true"
        dir="ltr"
        className="rounded border border-current/25 px-1.5 font-sans text-[0.6875rem] opacity-70 max-lg:hidden"
      >
        {mac ? "⌘K" : "Ctrl K"}
      </kbd>
    </button>
  )
}
