"use client"

import { type Notification } from "@serdeo/contracts/notification"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { NotificationIcon } from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import {
  markRead,
  NotificationRow,
  notificationsQuery,
  useMarkRead,
} from "@/entities/notification"
import { useSession } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { LoadError } from "@/shared/ui"
import { NotificationsLoading } from "./notifications-loading"

const groups = ["today", "yesterday", "earlier"] as const

export function NotificationsView() {
  const t = useTranslations("notifications")
  const format = useFormat()
  const { viewing } = useSession()
  const query = useQuery(notificationsQuery)
  const readAll = useMarkRead()

  if (query.isError) return <LoadError query={query} />
  if (!query.data) return <NotificationsLoading />
  const { items, unread } = query.data

  const today = format.today()
  const dayOf = (item: Notification) => {
    const day = format.dayOf(item.at)
    if (day === today) return "today"
    return day === format.addDays(today, -1) ? "yesterday" : "earlier"
  }
  const open = (item: Notification) => {
    if (!item.read && !viewing) void markRead([item.id])
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4 md:gap-6">
      <PageHeader
        title={t("title")}
        description={
          unread ? t("unreadCount", { count: unread }) : t("caughtUp")
        }
        actions={
          unread > 0 &&
          !viewing && (
            <ActionButton
              variant="outline"
              pending={readAll.isPending}
              onClick={() => readAll.mutate(undefined)}
            >
              {t("readAll")}
            </ActionButton>
          )
        }
      />
      {items.length ? (
        groups.map((group) => {
          const rows = items.filter((item) => dayOf(item) === group)
          if (!rows.length) return null
          return (
            <section key={group} className="flex flex-col gap-2">
              <h2 className="px-1 text-[0.8125rem] font-semibold text-muted-foreground">
                {t(`groups.${group}`)}
              </h2>
              <Card className="gap-0 py-0">
                <ul className="divide-y">
                  {rows.map((item) => (
                    <li key={item.id}>
                      <NotificationRow item={item} onOpen={open} />
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          )
        })
      ) : (
        <Card>
          <StateMessage
            icon={NotificationIcon}
            title={t("empty")}
            description={t("emptyHelp")}
          />
        </Card>
      )}
    </div>
  )
}
