import { type Feature } from "@serdeo/access/features"
import { type Permission } from "@serdeo/access/permissions"
import { roles, type Role } from "@serdeo/access/roles"
import { randomUUID } from "node:crypto"

import { featuresOf } from "./data/plans"
import { createPlatform, type Platform } from "./data/platform"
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
  business: { readOnly: boolean } | null
  workspace: Workspace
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
  const workspace = createWorkspace({
    name: account.business ?? "",
    empty: account.empty,
  })
  sessions.set(token, {
    account,
    permissions: roles[account.role],
    business: account.business ? { readOnly: account.readOnly ?? false } : null,
    workspace,
    // Read each time: a new plan works right away
    get features() {
      return account.business ? featuresOf(workspace.settings) : []
    },
    platform: createPlatform(),
  })
  const oldest = sessions.keys().next().value
  if (sessions.size > limit && oldest) sessions.delete(oldest)
  return token
}

export const allWorkspaces = () =>
  [...sessions.values()].map(({ workspace }) => workspace)

export const findSession = (token?: string) =>
  token ? sessions.get(token) : undefined

export const endSession = (token?: string) => token && sessions.delete(token)
