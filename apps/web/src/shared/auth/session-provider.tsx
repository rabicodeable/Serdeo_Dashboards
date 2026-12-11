"use client"

import { can, type Permission } from "@serdeo/access/permissions"
import { type Session } from "@serdeo/contracts/auth"
import { createContext, use, type ReactNode } from "react"

const SessionContext = createContext<Session | null>(null)

export const SessionProvider = ({
  session,
  children,
}: {
  session: Session
  children: ReactNode
}) => <SessionContext value={session}>{children}</SessionContext>

export function useSession() {
  const session = use(SessionContext)
  if (!session) throw new Error("This part is only for signed-in users")
  return session
}

/** `const can = useCan()`, then `can("job.approve")`. Hides things; the API decides. */
export function useCan() {
  const session = useSession()
  return (permission: Permission) => can(session, permission)
}
