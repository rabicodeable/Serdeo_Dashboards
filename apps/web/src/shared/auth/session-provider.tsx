"use client"

import { type Feature } from "@serdeo/access/features"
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

/** Pages without sign-in show calendar days only, so the zone makes no difference there. */
export const useTimeZone = () => use(SessionContext)?.timeZone ?? "UTC"

/** `const can = useCan()`, then `can("job.approve")`. Hides things; the API decides. */
export function useCan() {
  const session = useSession()
  return (permission: Permission) => can(session, permission)
}

/** `const has = useFeature()`, then `has("assistant")`: does the plan include it? */
export function useFeature() {
  const { features } = useSession()
  return (feature: Feature) => features.includes(feature)
}
