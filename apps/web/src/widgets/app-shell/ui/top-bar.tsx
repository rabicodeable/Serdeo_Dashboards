"use client"

import { useTranslations } from "next-intl"

import { NotificationBell } from "@/features/read-notifications"
import { SearchButton } from "@/features/search-everything"
import { LanguageSwitcher } from "@/features/switch-language"
import { ThemeMenu } from "@/features/switch-theme"
import { AccountMenu } from "./account-menu"

/** Search, language, theme, notifications and the account, from tablet up. */
export function TopBar() {
  const t = useTranslations("shell")

  return (
    <header
      aria-label={t("toolbar")}
      className="sticky top-0 z-30 hidden h-16 items-center gap-4 border-b bg-background/85 px-6 backdrop-blur-md md:flex lg:px-8"
    >
      <SearchButton className="flex h-10 w-full max-w-md items-center gap-2.5 rounded-lg border bg-card px-3 text-muted-foreground shadow-xs transition-colors outline-none hover:border-input hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50" />
      <div className="ms-auto flex items-center gap-1">
        <LanguageSwitcher />
        <ThemeMenu />
        <NotificationBell />
        <span aria-hidden="true" className="mx-2 h-6 w-px bg-border" />
        <AccountMenu />
      </div>
    </header>
  )
}
