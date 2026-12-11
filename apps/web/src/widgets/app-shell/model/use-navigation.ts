"use client"

import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"

import { useCan } from "@/shared/auth"
import { isActive, navigation } from "./navigation"

export function useNavigation() {
  const can = useCan()
  const path = usePathname()
  const t = useTranslations("shell.nav")

  const items = navigation
    .filter(({ permission }) => can(permission))
    .map((item) => ({
      ...item,
      label: t(item.id),
      active: isActive(item.href, path),
    }))

  return { items, tabs: items.filter((item) => "tab" in item).slice(0, 4) }
}
