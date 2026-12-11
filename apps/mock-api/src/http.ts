import { type Feature } from "@serdeo/access/features"
import { can, type Permission } from "@serdeo/access/permissions"
import { type ErrorCode } from "@serdeo/contracts/error"
import { type AuditEntry } from "@serdeo/contracts/staff"
import { type Context, type ErrorHandler, type MiddlewareHandler } from "hono"
import { getCookie } from "hono/cookie"
import { randomUUID } from "node:crypto"
import { ZodError, type z } from "zod"

import { findSession, type SignedIn } from "./sessions"

export type Env = { Variables: { session: SignedIn } }

const statuses = {
  "amount-too-high": 422,
  "code-taken": 409,
  "code-wrong": 422,
  conflict: 409,
  "email-taken": 409,
  expired: 410,
  forbidden: 403,
  "has-jobs": 409,
  "has-payments": 409,
  "last-admin": 409,
  invalid: 422,
  "invalid-credentials": 401,
  "no-audience": 422,
  "not-found": 404,
  offline: 503,
  "password-wrong": 422,
  "payments-off": 409,
  "phone-taken": 409,
  "plan-needed": 403,
  "read-only": 403,
  server: 500,
  "time-taken": 409,
  "too-many-attempts": 429,
  unauthenticated: 401,
} as const satisfies Record<ErrorCode, number>

export class Problem extends Error {
  constructor(readonly code: ErrorCode) {
    super(code)
  }
}

export const onError: ErrorHandler = (error, c) => {
  const code: ErrorCode =
    error instanceof Problem
      ? error.code
      : error instanceof ZodError
        ? "invalid"
        : "server"
  if (code === "server") console.error(error)
  return c.json({ code }, statuses[code])
}

/** Another website cannot send this header, so it cannot act for a signed-in user. */
const isOwnClient = (c: Context) =>
  c.req.method === "GET" || c.req.header("x-serdeo-client") === "web"

/** Every private route names the permission it needs, and the part of the plan if there is one. */
export const allow =
  (permission?: Permission, feature?: Feature): MiddlewareHandler<Env> =>
  async (c, next) => {
    const session = findSession(getCookie(c, "session"))
    if (!session) throw new Problem("unauthenticated")
    if (!isOwnClient(c)) throw new Problem("forbidden")

    // Looking at a business never changes it. Only leaving is possible
    const leaves = c.req.path === "/auth/stop-viewing"
    if (session.viewing && c.req.method !== "GET" && !leaves) {
      throw new Problem("read-only")
    }
    if (permission && !can(session, permission)) {
      const onlyLocked = session.permissions.includes(permission)
      throw new Problem(onlyLocked ? "read-only" : "forbidden")
    }
    if (feature && !session.features.includes(feature)) {
      throw new Problem("plan-needed")
    }
    c.set("session", session)
    await next()
  }

/** Every action of Serdeo staff is kept, with the reason. */
export const record = (
  c: Context<Env>,
  type: AuditEntry["type"],
  subject: string,
  reason = "",
) =>
  c.get("session").operations.log.push({
    id: randomUUID(),
    type,
    by: c.get("session").account.name,
    at: new Date().toISOString(),
    subject,
    reason,
  })

export const body = async <T extends z.ZodType>(c: Context, schema: T) =>
  schema.parse(await c.req.json().catch(() => null))
