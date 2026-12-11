"use client"

import { cn } from "cn"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { CountBadge } from "@serdeo/ui/patterns/count-badge"
import { NotificationBell } from "@/features/read-notifications"
import { SearchButton } from "@/features/search-everything"
import { Logo } from "@/shared/ui"
import { useCounts } from "../model/use-counts"
import { useNavigation } from "../model/use-navigation"
import { AccountMenu } from "./account-menu"

const entry =
  "flex h-10 w-full items-center gap-3 rounded-lg px-3 font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring max-lg:justify-center"

/** Icons only on tablets, icons and words on wide screens. */
export function Sidebar() {
  const t = useTranslations("shell")
  const { items } = useNavigation()
  const countOf = useCounts()

  return (
    <aside className="fixed inset-y-0 start-0 z-30 hidden w-18 flex-col bg-sidebar text-sidebar-foreground md:flex lg:w-64">
      <div className="flex h-18 items-center overflow-hidden px-5 text-white">
        <Logo className="max-lg:gap-6" />
      </div>
      <div className="flex flex-col gap-1 px-3 pb-2">
        <SearchButton
          className={cn(entry, "bg-sidebar-accent/70 hover:text-white")}
        />
        <NotificationBell
          className={cn(
            entry,
            "hover:bg-sidebar-accent hover:text-white data-popup-open:bg-sidebar-accent data-popup-open:text-white",
          )}
        />
      </div>
      <nav
        aria-label={t("menu")}
        className="no-scrollbar flex-1 overflow-y-auto px-3 py-2"
      >
        <ul className="flex flex-col gap-1">
          {items.map(({ id, href, label, active, icon: Glyph }) => {
            const badge = countOf(id)
            return (
              <li key={id}>
                <Link
                  href={href}
                  title={label}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    entry,
                    active
                      ? "bg-sidebar-primary text-white"
                      : "hover:bg-sidebar-accent hover:text-white",
                  )}
                >
                  <span className="relative">
                    <Glyph filled={active} />
                    {badge && badge.count > 0 && (
                      <span className="absolute -end-1 -top-1 size-2 rounded-full bg-destructive lg:hidden" />
                    )}
                  </span>
                  <span className="flex-1 truncate max-lg:sr-only">
                    {label}
                  </span>
                  {badge && (
                    <CountBadge {...badge} className="max-lg:sr-only" />
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <AccountMenu />
      </div>
    </aside>
  )
}
