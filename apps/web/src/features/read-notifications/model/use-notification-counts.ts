"use client"

import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { notificationsQuery } from "@/entities/notification"
import { useHydrated } from "@/shared/ui"

/**
 * Unread notifications, the numbers next to Inbox and Leads, and what screen readers say for the bell.
 * Zero until the page has started: parts of a page start at different times, and
 * a count that arrived in between would differ from what the server drew.
 */
export function useNotificationCounts() {
  const t = useTranslations("notifications")
  const hydrated = useHydrated()
  const query = useQuery(notificationsQuery)
  const data = hydrated ? query.data : undefined
  const unread = data?.unread ?? 0
  return {
    unread,
    inbox: data?.counts.inbox ?? 0,
    leads: data?.counts.leads ?? 0,
    name: unread
      ? `${t("title")}, ${t("unreadCount", { count: unread })}`
      : t("title"),
  }
}
