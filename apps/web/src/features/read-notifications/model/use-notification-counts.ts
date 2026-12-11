"use client"

import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { notificationsQuery } from "@/entities/notification"

/** Unread notifications, the numbers next to Inbox and Leads, and what screen readers say for the bell. */
export function useNotificationCounts() {
  const t = useTranslations("notifications")
  const { data } = useQuery(notificationsQuery)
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
