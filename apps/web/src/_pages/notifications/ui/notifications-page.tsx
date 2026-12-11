import { notificationsQuery } from "@/entities/notification"
import { Prefetch } from "@/shared/api/index.server"
import { requireSession } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { NotificationsView } from "./notifications-view"

export const generateMetadata = pageTitle("notifications.title")

/** For everyone who signs in. Each person gets their own. */
export async function NotificationsPage() {
  await requireSession()

  return (
    <Prefetch queries={[notificationsQuery]}>
      <NotificationsView />
    </Prefetch>
  )
}
