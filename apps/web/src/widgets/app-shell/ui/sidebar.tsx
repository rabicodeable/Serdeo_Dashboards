"use client"

import { cn } from "cn"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { Logo } from "@/shared/ui"
import { useNavigation } from "../model/use-navigation"
import { AccountMenu } from "./account-menu"

/** Icons only on tablets, icons and words on wide screens. */
export function Sidebar() {
  const t = useTranslations("shell")
  const { items } = useNavigation()

  return (
    <aside className="fixed inset-y-0 start-0 z-30 hidden w-18 flex-col bg-sidebar text-sidebar-foreground md:flex lg:w-64">
      <div className="flex h-18 items-center overflow-hidden px-5 text-white">
        <Logo className="max-lg:gap-6" />
      </div>
      <nav
        aria-label={t("menu")}
        className="no-scrollbar flex-1 overflow-y-auto px-3 py-2"
      >
        <ul className="flex flex-col gap-1">
          {items.map(({ id, href, label, active, icon: Glyph }) => (
            <li key={id}>
              <Link
                href={href}
                title={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-lg px-3 font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring max-lg:justify-center",
                  active
                    ? "bg-sidebar-primary text-white"
                    : "hover:bg-sidebar-accent hover:text-white",
                )}
              >
                <Glyph filled={active} />
                <span className="truncate max-lg:sr-only">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <AccountMenu />
      </div>
    </aside>
  )
}
