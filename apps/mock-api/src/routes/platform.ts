import { reasonInput } from "@serdeo/contracts/job"
import {
  businessForms,
  businessNoteInput,
  viewAsInput,
  type BusinessStatus,
} from "@serdeo/contracts/platform"
import { Hono, type Context } from "hono"
import { randomUUID } from "node:crypto"

import {
  assistantLimits,
  isPaying,
  priceOf,
  type StoredBusiness,
} from "../data/platform"
import { addDays, dayFromToday } from "../data/dates"
import { allow, body, Problem, record, type Env } from "../http"
import { answerList } from "../list"
import { startViewing } from "../sessions"
import { demoCode } from "./auth"

const read = (c: Context<Env>) => {
  const business = c
    .get("session")
    .platform.businesses.find(({ id }) => id === c.req.param("id"))
  if (!business) throw new Problem("not-found")
  return business
}

const inStatus =
  (...statuses: BusinessStatus[]) =>
  ({ status }: StoredBusiness) =>
    statuses.includes(status)

const change = async (
  c: Context<Env>,
  from: BusinessStatus[],
  to: BusinessStatus,
  type: "suspended" | "reactivated",
) => {
  const business = read(c)
  const { reason } = await body(c, reasonInput)
  if (!from.includes(business.status)) throw new Problem("conflict")
  business.status = to
  return keep(c, business, type, reason)
}

/** Writes what happened in the history of the business and in the audit log. */
const keep = (
  c: Context<Env>,
  business: StoredBusiness,
  type:
    | "suspended"
    | "reactivated"
    | "plan-changed"
    | "trial-extended"
    | "credits-granted"
    | "viewed",
  reason: string,
) => {
  business.events.push({
    id: randomUUID(),
    type,
    by: c.get("session").account.name,
    at: new Date().toISOString(),
    reason,
  })
  record(c, type, business.name.en, reason)
  return c.json(show(business))
}

const show = (business: StoredBusiness) => ({
  ...business,
  events: business.events.toReversed(),
})

export const platformRoutes = new Hono<Env>()
  .get("/overview", allow("platform.overview.view"), (c) =>
    c.json(c.get("session").platform.overview()),
  )
  .get("/businesses", allow("platform.business.view"), (c) =>
    answerList(c, c.get("session").platform.businesses, {
      views: {
        all: () => true,
        paying: inStatus("active", "past-due"),
        trial: inStatus("trial"),
        attention: inStatus("past-due", "ended", "suspended"),
      },
      search: ({ name, owner, email, city }) => [
        name.en,
        name.ar,
        owner,
        email,
        city,
      ],
      sorts: {
        joined: ({ joined }) => joined,
        name: ({ name }) => name.en,
        monthly: ({ monthly }) => monthly,
      },
      filters: {
        status: ({ status }) => status,
        plan: ({ plan }) => plan,
        country: ({ country }) => country,
      },
    }),
  )
  .get("/businesses/:id", allow("platform.business.view"), (c) =>
    c.json(show(read(c))),
  )
  .post("/businesses/:id/suspend", allow("platform.business.manage"), (c) =>
    change(c, ["active", "past-due", "trial"], "suspended", "suspended"),
  )
  .post("/businesses/:id/reactivate", allow("platform.business.manage"), (c) =>
    change(c, ["suspended"], "active", "reactivated"),
  )
  .post(
    "/businesses/:id/plan",
    allow("platform.business.manage"),
    async (c) => {
      const business = read(c)
      const { plan, reason } = await body(c, businessForms.plan)
      if (plan === business.plan) throw new Problem("conflict")
      const { price, monthly } = priceOf(business.country, plan)
      Object.assign(business, {
        plan,
        price,
        monthly: isPaying(business) ? monthly : 0,
        assistant: { ...business.assistant, limit: assistantLimits[plan] },
      })
      return keep(c, business, "plan-changed", reason)
    },
  )
  .post(
    "/businesses/:id/trial",
    allow("platform.business.manage"),
    async (c) => {
      const business = read(c)
      const { days, reason } = await body(c, businessForms.trial)
      if (business.status !== "trial" && business.status !== "ended") {
        throw new Problem("conflict")
      }
      // An ended trial starts again today
      business.trialEnds = addDays(
        business.status === "trial" && business.trialEnds
          ? business.trialEnds
          : dayFromToday(0),
        days,
      )
      business.status = "trial"
      return keep(c, business, "trial-extended", reason)
    },
  )
  .post(
    "/businesses/:id/credits",
    allow("platform.business.manage"),
    async (c) => {
      const business = read(c)
      const { credits, reason } = await body(c, businessForms.credits)
      business.assistant.limit += credits
      return keep(c, business, "credits-granted", reason)
    },
  )
  .post(
    "/businesses/:id/notes",
    allow("platform.business.manage"),
    async (c) => {
      const business = read(c)
      const { text } = await body(c, businessNoteInput)
      business.notes.push({
        id: randomUUID(),
        author: c.get("session").account.name,
        text,
        at: new Date().toISOString(),
      })
      return c.json(show(business))
    },
  )
  .post(
    "/businesses/:id/view-as",
    allow("platform.business.view-as"),
    async (c) => {
      const business = read(c)
      const { code, reason } = await body(c, viewAsInput)
      if (code !== demoCode) throw new Problem("code-wrong")
      startViewing(c.get("session"), {
        id: business.id,
        name: business.name.en,
      })
      return keep(c, business, "viewed", reason)
    },
  )
