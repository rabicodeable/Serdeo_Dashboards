"use client"

import { cn } from "cn"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@serdeo/ui/components/popover"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import { NotificationIcon } from "@serdeo/ui/icons"
import { CountBadge } from "@serdeo/ui/patterns/count-badge"
import {
  markRead,
  NotificationRow,
  notificationsQuery,
  useMarkRead,
} from "@/entities/notification"
import { useSession } from "@/shared/auth"
import { routes } from "@/shared/routes"
import { MoreLink } from "@/shared/ui"
import { useNotificationCounts } from "../model/use-notification-counts"

/** The bell in the header. Opens the newest notifications below it. */
export function NotificationBell() {
  const t = useTranslations("notifications")
  const { viewing } = useSession()
  const [open, setOpen] = useState(false)
  const { data } = useQuery(notificationsQuery)
  const { unread, name } = useNotificationCounts()
  const readAll = useMarkRead()

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative data-popup-open:bg-muted"
          />
        }
      >
        <span className="sr-only">{name}</span>
        <NotificationIcon filled={open} aria-hidden="true" />
        <span aria-hidden="true" className="absolute -end-1 -top-1">
          <CountBadge
            count={unread}
            label=""
            className="h-4.5 min-w-4.5 px-1 ring-2 ring-background"
          />
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-96 gap-0 overflow-hidden p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
          <h2 className="text-base font-semibold">{t("title")}</h2>
          {unread > 0 && !viewing && (
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0"
              disabled={readAll.isPending}
              onClick={() => readAll.mutate(undefined)}
            >
              {t("readAll")}
            </Button>
          )}
        </div>
        <div className="max-h-[min(28rem,70dvh)] overflow-y-auto">
          {!data ? (
            <div className="flex flex-col gap-3 p-4" aria-hidden="true">
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </div>
          ) : data.items.length ? (
            <ul className="divide-y">
              {data.items.slice(0, 8).map((item) => (
                <li key={item.id}>
                  <NotificationRow
                    item={item}
                    onOpen={(opened) => {
                      setOpen(false)
                      if (!opened.read && !viewing) void markRead([opened.id])
                    }}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-10 text-center text-muted-foreground">
              {t("empty")}
            </p>
          )}
        </div>
        <div
          className={cn(
            "border-t px-4 py-2.5",
            !data?.items.length && "hidden",
          )}
          onClick={() => setOpen(false)}
        >
          <MoreLink href={routes.notifications}>{t("all")}</MoreLink>
        </div>
      </PopoverContent>
    </Popover>
  )
}
