"use client"

import { useTranslations } from "next-intl"

import { SearchIcon } from "@serdeo/ui/icons"
import { IconButton } from "@serdeo/ui/patterns/icon-button"
import { NotificationsLink } from "@/features/read-notifications"
import { openSearch } from "@/features/search-everything"
import { ThemeMenu } from "@/features/switch-theme"

/** Search, theme and the bell for phones, where there is no side menu. In the header of Home. */
export function PhoneTools() {
  const t = useTranslations("search")

  return (
    <div className="flex items-center md:hidden">
      <IconButton icon={SearchIcon} label={t("open")} onClick={openSearch} />
      <ThemeMenu />
      <NotificationsLink />
    </div>
  )
}
