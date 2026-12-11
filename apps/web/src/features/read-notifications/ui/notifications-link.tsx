"use client"

import { NotificationIcon } from "@serdeo/ui/icons"
import { CountBadge } from "@serdeo/ui/patterns/count-badge"
import { routes } from "@/shared/routes"
import { LinkButton } from "@/shared/ui"
import { useNotificationCounts } from "../model/use-notification-counts"

/** On phones the bell opens the notifications page. */
export function NotificationsLink() {
  const { unread, name } = useNotificationCounts()

  return (
    <LinkButton
      href={routes.notifications}
      variant="ghost"
      size="icon"
      className="relative"
    >
      <span className="sr-only">{name}</span>
      <NotificationIcon aria-hidden="true" />
      <span aria-hidden="true">
        <CountBadge
          count={unread}
          label=""
          className="absolute -end-0.5 -top-0.5"
        />
      </span>
    </LinkButton>
  )
}
