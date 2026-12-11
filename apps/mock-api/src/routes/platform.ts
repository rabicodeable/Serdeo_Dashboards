import { reasonInput } from "@serdeo/contracts/job"
import { type BusinessStatus } from "@serdeo/contracts/platform"
import { Hono, type Context } from "hono"
import { randomUUID } from "node:crypto"

import { type StoredBusiness } from "../data/platform"
import { allow, body, Problem, type Env } from "../http"
import { answerList } from "../list"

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
  business.events.push({
    id: randomUUID(),
    type,
    by: c.get("session").account.name,
    at: new Date().toISOString(),
    reason,
  })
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
