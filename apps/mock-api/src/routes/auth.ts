import {
  forgotPasswordInput,
  resetPasswordInput,
  signInInput,
  signUpInput,
  verifyInput,
  type Session,
  type SignInResult,
} from "@serdeo/contracts/auth"
import { Hono, type Context } from "hono"
import { deleteCookie, getCookie, setCookie } from "hono/cookie"
import { randomUUID } from "node:crypto"

import { allow, body, Problem, type Env } from "../http"
import { accounts, endSession, startSession, type Account } from "../sessions"

/** In the demo every code is the same. The sign-in page says so. */
export const demoCode = "123456"

const cookie = { httpOnly: true, path: "/", sameSite: "Lax" } as const

/** People between the first and the second step, by a short-lived cookie. */
const waiting = new Map<string, { account: Account; reset: boolean }>()

const askForCode = (c: Context, account: Account, reset = false) => {
  const token = randomUUID()
  waiting.set(token, { account, reset })
  setCookie(c, "step", token, { ...cookie, maxAge: 600 })
}

const takeStep = (c: Context, code: string, reset: boolean) => {
  const token = getCookie(c, "step") ?? ""
  const step = waiting.get(token)
  if (step?.reset !== reset) throw new Problem("expired")
  countAttempt(token)
  if (code !== demoCode) throw new Problem("code-wrong")

  waiting.delete(token)
  deleteCookie(c, "step", cookie)
  return step.account
}

const attempts = new Map<string, { count: number; until: number }>()
const maxAttempts = 5

/** Stops someone from guessing a password or a code. */
function countAttempt(key: string) {
  const now = Date.now()
  const known = attempts.get(key)
  const current =
    known && known.until > now ? known : { count: 0, until: now + 60_000 }
  if (current.count >= maxAttempts) throw new Problem("too-many-attempts")
  attempts.set(key, { ...current, count: current.count + 1 })
}

const signIn = (c: Context, account: Account) => {
  setCookie(c, "session", startSession(account), {
    ...cookie,
    maxAge: 60 * 60 * 12,
  })
  return c.json({ next: "done" } satisfies SignInResult)
}

export const authRoutes = new Hono<Env>()
  .get("/session", allow(), (c) => {
    const { account, permissions, features, business, viewing, workspace } =
      c.get("session")
    return c.json({
      user: { id: account.email, name: account.name, email: account.email },
      permissions: [...permissions],
      features: [...features],
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      viewing: viewing && { until: new Date(viewing.until).toISOString() },
      business: business && {
        id: business.id,
        name: business.name,
        readOnly: business.readOnly,
        currency: "USD",
        country: workspace.setup.business.country,
      },
    } satisfies Session)
  })
  .post("/auth/sign-in", async (c) => {
    const { email, password } = await body(c, signInInput)
    const account = accounts.get(email)
    if (account?.password !== password) {
      countAttempt(email)
      throw new Problem("invalid-credentials")
    }
    attempts.delete(email)

    // Staff can open every business, so a password alone is not enough
    if (account.role === "super_admin") {
      askForCode(c, account)
      return c.json({ next: "app-code" } satisfies SignInResult)
    }
    return signIn(c, account)
  })
  .post("/auth/google", (c) => {
    const owner = accounts.get("owner@serdeo.example")
    if (!owner) throw new Problem("server")
    return signIn(c, owner)
  })
  .post("/auth/sign-up", async (c) => {
    const { name, business, email, password } = await body(c, signUpInput)
    if (accounts.has(email)) throw new Problem("email-taken")
    askForCode(c, {
      name,
      email,
      password,
      business,
      role: "owner",
      empty: true,
    })
    return c.json({ next: "email-code" } satisfies SignInResult)
  })
  .post("/auth/verify", async (c) => {
    const { code } = await body(c, verifyInput)
    const account = takeStep(c, code, false)
    accounts.set(account.email, account)
    return signIn(c, account)
  })
  .post("/auth/resend-code", (c) => {
    if (!waiting.has(getCookie(c, "step") ?? "")) throw new Problem("expired")
    return c.json({})
  })
  .post("/auth/forgot-password", async (c) => {
    const { email } = await body(c, forgotPasswordInput)
    const account = accounts.get(email)
    // The answer is the same for unknown emails, so nobody can find out who has an account
    if (account) askForCode(c, account, true)
    return c.json({})
  })
  .post("/auth/reset-password", async (c) => {
    const { code, password } = await body(c, resetPasswordInput)
    const account = takeStep(c, code, true)
    accounts.set(account.email, { ...account, password })
    return c.json({})
  })
  .post("/auth/stop-viewing", allow(), (c) => {
    const session = c.get("session")
    session.viewing = null
    session.notifications = null
    return c.json({})
  })
  .post("/auth/sign-out", (c) => {
    endSession(getCookie(c, "session"))
    deleteCookie(c, "session", cookie)
    return c.json({})
  })
