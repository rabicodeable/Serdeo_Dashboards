"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHandle,
  DialogTitle,
} from "@serdeo/ui/components/dialog"
import {
  LanguageIcon,
  NotificationIcon,
  SearchIcon,
  SignOutIcon,
} from "@serdeo/ui/icons"
import { CountBadge } from "@serdeo/ui/patterns/count-badge"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { Person } from "@serdeo/ui/patterns/person"
import { useNotificationCounts } from "@/features/read-notifications"
import { openSearch } from "@/features/search-everything"
import { useSignOut } from "@/features/sign-out"
import { useLanguage } from "@/features/switch-language"
import { ThemeChoice } from "@/features/switch-theme"
import { useSession } from "@/shared/auth"
import { routes } from "@/shared/routes"
import { LinkButton } from "@/shared/ui"
import { useCounts } from "../model/use-counts"
import { useNavigation } from "../model/use-navigation"

/** Everything that does not fit in the bar: all pages, theme, language and sign out. */
export function MoreSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const t = useTranslations("shell")
  const { user, business } = useSession()
  const { items } = useNavigation()
  const language = useLanguage()
  const signOut = useSignOut()
  const countOf = useCounts()
  const { unread } = useNotificationCounts()
  const tNotes = useTranslations("notifications")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHandle />
        <DialogBody>
          <DialogTitle className="sr-only">{t("menu")}</DialogTitle>
          <Person name={user.name} note={business?.name ?? t("staff")} />
          <div className="flex gap-2 *:flex-1">
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false)
                openSearch()
              }}
            >
              <SearchIcon />
              {t("search")}
            </Button>
            <LinkButton
              href={routes.notifications}
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              <NotificationIcon />
              {tNotes("title")}
              <CountBadge
                count={unread}
                label={tNotes("unreadCount", { count: unread })}
              />
            </LinkButton>
          </div>
          <ul className="grid grid-cols-4 gap-x-1 gap-y-3">
            {items.map(({ id, href, label, active, icon: Glyph }) => (
              <li key={id} className="relative">
                <CountBadge
                  count={countOf(id)?.count ?? 0}
                  label={countOf(id)?.label ?? ""}
                  className="absolute end-2 top-0 z-1"
                />
                <Link
                  href={href}
                  onClick={() => onOpenChange(false)}
                  aria-current={active ? "page" : undefined}
                  className="group flex flex-col items-center gap-1.5 rounded-xl py-1 text-center text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="grid size-13 place-items-center rounded-2xl bg-muted text-foreground transition-colors group-active:bg-accent group-aria-[current=page]:bg-primary group-aria-[current=page]:text-primary-foreground">
                    <Glyph filled={active} className="size-6" />
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3 border-t pt-4">
            <span className="font-medium">{t("theme.label")}</span>
            <ThemeChoice />
          </div>
          <div className="flex gap-2 *:flex-1">
            {language.others.map(({ locale, name }) => (
              <Button
                key={locale}
                lang={locale}
                variant="outline"
                onClick={() => language.change(locale)}
              >
                <LanguageIcon />
                {name}
              </Button>
            ))}
            <ActionButton
              variant="outline"
              pending={signOut.isPending}
              onClick={() => signOut.mutate()}
            >
              <SignOutIcon />
              {t("signOut")}
            </ActionButton>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
