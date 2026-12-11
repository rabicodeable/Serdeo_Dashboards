"use client"

import { cn } from "cn"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { MenuIcon } from "@serdeo/ui/icons"
import { useNotificationCounts } from "@/features/read-notifications"
import { type Icon } from "@serdeo/ui/lib/create-icon"
import { useNavigation } from "../model/use-navigation"
import { MoreSheet } from "./more-sheet"

const tab =
  "flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=page]:text-primary aria-expanded:text-primary"

const TabContent = ({
  icon: Glyph,
  label,
  active,
  dot = false,
}: {
  icon: Icon
  label: string
  active: boolean
  /** Something new behind this tab. */
  dot?: boolean
}) => (
  <>
    <span
      className={cn(
        "relative grid h-7 w-14 place-items-center rounded-full transition-colors",
        active && "bg-accent",
      )}
    >
      <Glyph filled={active} className="size-5.5" />
      {dot && (
        <span className="absolute end-3 top-0.5 size-2 rounded-full bg-destructive ring-2 ring-card" />
      )}
    </span>
    {label}
  </>
)

/** The main menu on phones. */
export function TabBar() {
  const t = useTranslations("shell")
  const { items, tabs } = useNavigation()
  const [open, setOpen] = useState(false)
  const counts = useNotificationCounts()
  const news = counts.unread + counts.inbox + counts.leads > 0
  // "More" is active on the pages that have no tab of their own
  const onMore = items.some(
    (item) => item.active && !tabs.some(({ id }) => id === item.id),
  )

  return (
    <nav
      aria-label={t("menu")}
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-safe backdrop-blur-md md:hidden"
    >
      <ul className="flex *:flex-1">
        {tabs.map(({ id, href, icon, label, active }) => (
          <li key={id}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={tab}
            >
              <TabContent icon={icon} label={label} active={active} />
            </Link>
          </li>
        ))}
        <li>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className={tab}
          >
            <TabContent
              icon={MenuIcon}
              label={t("more")}
              active={open || onMore}
              dot={news}
            />
          </button>
        </li>
      </ul>
      <MoreSheet open={open} onOpenChange={setOpen} />
    </nav>
  )
}
