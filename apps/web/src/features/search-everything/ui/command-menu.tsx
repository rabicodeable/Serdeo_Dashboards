"use client"

import { cn } from "cn"
import { type SearchResult } from "@serdeo/contracts/search"
import { useQuery } from "@tanstack/react-query"
import { type Route } from "next"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import {
  useDeferredValue,
  useEffect,
  useId,
  useState,
  type KeyboardEvent,
} from "react"

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@serdeo/ui/components/dialog"
import { Spinner } from "@serdeo/ui/components/spinner"
import {
  AddIcon,
  BusinessIcon,
  CustomersIcon,
  HelpIcon,
  InvoiceIcon,
  JobsIcon,
  LeadsIcon,
  QuoteIcon,
  SearchIcon,
  UploadIcon,
} from "@serdeo/ui/icons"
import { type Icon } from "@serdeo/ui/lib/create-icon"
import { useCan } from "@/shared/auth"
import { routes } from "@/shared/routes"
import { searchQuery } from "../api/search-query"
import { isShortcut, searchEvent } from "../model/open-search"

export type Page = { id: string; label: string; href: string; icon: Icon }

type Option = {
  id: string
  group: "pages" | "actions" | SearchResult["kind"]
  label: string
  detail?: string
  href: string
  icon: Icon
}

const kinds: Record<
  SearchResult["kind"],
  [Icon, (result: SearchResult) => string]
> = {
  customer: [CustomersIcon, ({ id }) => routes.customer(id)],
  job: [JobsIcon, ({ id }) => routes.job(id)],
  quote: [QuoteIcon, ({ id }) => routes.quote(id)],
  invoice: [InvoiceIcon, ({ id }) => routes.invoice(id)],
  lead: [
    LeadsIcon,
    ({ title }) => `${routes.leads}?q=${encodeURIComponent(title)}`,
  ],
  business: [BusinessIcon, ({ id }) => routes.business(id)],
  ticket: [HelpIcon, ({ id }) => routes.ticket(id)],
}

/**
 * One box to find any record or page. Arrow keys move, Enter opens, Escape closes.
 * On phones it fills the screen.
 */
export function CommandMenu({ pages }: { pages: Page[] }) {
  const t = useTranslations("search")
  const can = useCan()
  const router = useRouter()
  const id = useId()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [active, setActive] = useState(0)
  const q = useDeferredValue(text.trim())
  const results = useQuery({
    ...searchQuery(q),
    enabled: open && q.length >= 2,
  })

  useEffect(() => {
    const show = () => setOpen(true)
    const key = (event: globalThis.KeyboardEvent) => {
      if (!isShortcut(event)) return
      event.preventDefault()
      setOpen((now) => !now)
    }
    window.addEventListener(searchEvent, show)
    window.addEventListener("keydown", key)
    return () => {
      window.removeEventListener(searchEvent, show)
      window.removeEventListener("keydown", key)
    }
  }, [])

  const actions: Option[] = [
    {
      id: "new-quote",
      label: t("actions.quote"),
      href: routes.newQuote,
      icon: AddIcon,
      allowed: can("quote.manage"),
    },
    {
      id: "new-invoice",
      label: t("actions.invoice"),
      href: routes.newInvoice,
      icon: AddIcon,
      allowed: can("invoice.manage"),
    },
    {
      id: "import",
      label: t("actions.import"),
      href: routes.importCustomers,
      icon: UploadIcon,
      allowed: can("customer.manage"),
    },
  ].flatMap(({ allowed, ...action }) =>
    allowed ? { ...action, group: "actions" as const } : [],
  )

  const words = text.trim().toLowerCase()
  const options: Option[] = [
    ...(q.length >= 2 ? (results.data ?? []) : []).map((result): Option => {
      const [icon, link] = kinds[result.kind]
      return {
        id: `${result.kind}-${result.id}`,
        group: result.kind,
        label: result.title,
        detail: result.detail,
        href: link(result),
        icon,
      }
    }),
    ...pages
      .filter(({ label }) => label.toLowerCase().includes(words))
      .map((page) => ({ ...page, group: "pages" as const })),
    ...actions.filter(({ label }) => label.toLowerCase().includes(words)),
  ]
  const current = Math.min(active, options.length - 1)

  const close = (next: boolean) => {
    setOpen(next)
    if (!next) {
      setText("")
      setActive(0)
    }
  }
  const go = (option?: Option) => {
    if (!option) return
    close(false)
    router.push(option.href as Route)
  }
  const move = (event: KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (by) {
      event.preventDefault()
      setActive((current + by + options.length) % Math.max(options.length, 1))
      document
        .getElementById(`${id}-${current + by}`)
        ?.scrollIntoView({ block: "nearest" })
    }
    if (event.key === "Enter") {
      event.preventDefault()
      go(options[current])
    }
  }

  const searching = q.length >= 2 && results.isFetching
  const nothing = q.length >= 2 && !results.isFetching && !options.length

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-sm:top-0 max-sm:max-h-none max-sm:rounded-none sm:top-[12vh] sm:max-w-xl sm:translate-y-0">
        <DialogTitle className="sr-only">{t("title")}</DialogTitle>
        <div className="flex items-center gap-3 border-b px-4 pt-safe sm:pt-0">
          <SearchIcon className="size-5 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls={`${id}-list`}
            aria-activedescendant={
              options.length ? `${id}-${current}` : undefined
            }
            aria-autocomplete="list"
            aria-label={t("title")}
            placeholder={t("placeholder")}
            value={text}
            maxLength={80}
            onChange={(event) => {
              setText(event.target.value)
              setActive(0)
            }}
            onKeyDown={move}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          {searching && <Spinner className="size-4 text-muted-foreground" />}
          <button
            type="button"
            onClick={() => close(false)}
            className="rounded-md px-2 py-1 text-[0.8125rem] font-medium text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t("close")}
          </button>
        </div>
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={t("results")}
          className="flex-1 overflow-y-auto p-2 sm:max-h-[60vh]"
        >
          {options.map((option, index) => {
            const first = options[index - 1]?.group !== option.group
            const Glyph = option.icon
            return (
              <li key={option.id} role="presentation">
                {first && (
                  <p
                    role="presentation"
                    className="px-3 pt-3 pb-1.5 text-[0.75rem] font-semibold tracking-wide text-muted-foreground uppercase rtl:tracking-normal"
                  >
                    {t(`groups.${option.group}`)}
                  </p>
                )}
                <div
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={index === current}
                  onPointerMove={() => setActive(index)}
                  onClick={() => go(option)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5",
                    index === current && "bg-accent",
                  )}
                >
                  <Glyph className="size-5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <bdi className="block truncate font-medium">
                      {option.label}
                    </bdi>
                    {option.detail && (
                      <bdi className="block truncate text-[0.8125rem] text-muted-foreground">
                        {option.detail}
                      </bdi>
                    )}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
        <p
          aria-live="polite"
          className={cn(
            "px-4 pb-6 text-center text-muted-foreground",
            !nothing && "sr-only",
          )}
        >
          {nothing
            ? t("nothing", { text: text.trim() })
            : q.length >= 2 &&
              !searching &&
              t("found", { count: options.length })}
        </p>
        <p className="hidden border-t px-4 py-2.5 text-[0.75rem] text-muted-foreground sm:block">
          {t("keys")}
        </p>
      </DialogContent>
    </Dialog>
  )
}
