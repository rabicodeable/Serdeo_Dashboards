import { type ReactNode } from "react"

import { SessionProvider } from "@/shared/auth"
import { requireSession } from "@/shared/auth/index.server"
import { AppShell } from "@/widgets/app-shell"

/** Every page after sign-in, for both dashboards. */
export async function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider session={await requireSession()}>
      <AppShell>{children}</AppShell>
    </SessionProvider>
  )
}
