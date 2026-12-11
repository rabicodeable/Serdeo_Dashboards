import { type Notification } from "@serdeo/contracts/notification"
import { type Feature } from "@serdeo/access/features"
import { type Permission } from "@serdeo/access/permissions"
import { roles, type Role } from "@serdeo/access/roles"
import { randomUUID } from "node:crypto"

import { featuresOf } from "./data/plans"
import { createPlatform, type Platform } from "./data/platform"
import { createOperations, type Operations } from "./data/operations"
import { createWorkspace, type Workspace } from "./data/workspace"

export type Account = {
  name: string
  email: string
  password: string
  role: Role
  /** Empty for Serdeo staff. */
  business: string | null
  /** A new business starts without sample data. */
  empty?: boolean
  readOnly?: boolean
}

export type SignedIn = {
  account: Account
  permissions: readonly Permission[]
  features: readonly Feature[]
  business: { id: string; name: string; readOnly: boolean } | null
  /** The business Serdeo staff look at, and until when. */
  viewing: { id: string; name: string; until: number } | null
  operations: Operations
  workspace: Workspace
  /** Made on first use. */
  notifications: Notification[] | null
  platform: Platform
}

const demoPassword = "Serdeo-demo-1"

export const accounts = new Map<string, Account>(
  [
    {
      name: "Sam Carter",
      email: "owner@serdeo.example",
      role: "owner" as const,
      business: "BlueFlow Plumbing & Air",
    },
    {
      name: "Nadia Karim",
      email: "readonly@serdeo.example",
      role: "owner" as const,
      business: "Karim Cleaning Co",
      readOnly: true,
    },
    {
      name: "Alex Morgan",
      email: "admin@serdeo.example",
      role: "super_admin" as const,
      business: null,
    },
  ].map((account) => [account.email, { ...account, password: demoPassword }]),
)

/*
 * Each sign-in gets its own copy of the sample data. Two people can try the demo,
 * or two tests can run, without changing each other's screens.
 */
const sessions = new Map<string, SignedIn>()
const limit = 500

export function startSession(account: Account) {
  const token = randomUUID()
  const platform = createPlatform()
  const session: SignedIn = {
    account,
    viewing: null,
    notifications: null,
    platform,
    operations: createOperations(platform.businesses),
    workspace: createWorkspace({
      name: account.business ?? "",
      empty: account.empty,
    }),
    // These are read each time: a new plan, or looking at a business, works right away
    get permissions() {
      return roles[session.viewing ? "owner" : account.role]
    },
    get business() {
      if (session.viewing) return { ...session.viewing, readOnly: true }
      return account.business
        ? {
            id: "1",
            name: account.business,
            readOnly: account.readOnly ?? false,
          }
        : null
    },
    get features() {
      return session.business ? featuresOf(session.workspace.settings) : []
    },
  }
  sessions.set(token, session)
  const oldest = sessions.keys().next().value
  if (sessions.size > limit && oldest) sessions.delete(oldest)
  return token
}

export const allWorkspaces = () =>
  [...sessions.values()].map(({ workspace }) => workspace)

export function findSession(token?: string) {
  const session = token ? sessions.get(token) : undefined
  if (session?.viewing && session.viewing.until < Date.now()) {
    session.viewing = null
  }
  return session
}

/** Shows Serdeo staff what the owner of a business sees. */
export function startViewing(
  session: SignedIn,
  business: { id: string; name: string },
) {
  const minutes = session.operations.rules.viewMinutes
  session.workspace = createWorkspace({ name: business.name })
  session.notifications = null
  session.viewing = { ...business, until: Date.now() + minutes * 60_000 }
}

export const endSession = (token?: string) => token && sessions.delete(token)
