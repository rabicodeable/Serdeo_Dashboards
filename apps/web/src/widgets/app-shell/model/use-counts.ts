"use client"

import { useTranslations } from "next-intl"

import { useNotificationCounts } from "@/features/read-notifications"

/** The number next to a menu entry, with words for screen readers. */
export function useCounts() {
  const t = useTranslations("shell.counts")
  const counts = useNotificationCounts()

  return (id: string) => {
    if (id !== "inbox" && id !== "leads") return null
    return { count: counts[id], label: t(id, { count: counts[id] }) }
  }
}
