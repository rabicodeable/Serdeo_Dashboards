import { type ReactNode } from "react"

import { notificationsQuery } from "@/entities/notification"
import { Prefetch } from "@/shared/api/index.server"
import { SessionProvider } from "@/shared/auth"
import { requireSession } from "@/shared/auth/index.server"
import { AppShell } from "@/widgets/app-shell"

/**
 * Every page after sign-in, for both dashboards. Unread counts come with the
 * first page, so the bell and menu badges never appear late or differ from the server.
 */
export async function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider session={await requireSession()}>
      <Prefetch queries={[notificationsQuery]}>
        <AppShell>{children}</AppShell>
      </Prefetch>
    </SessionProvider>
  )
}
