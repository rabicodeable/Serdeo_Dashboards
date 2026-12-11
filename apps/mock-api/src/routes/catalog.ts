import { isoDate, id } from "@serdeo/contracts/fields"
import { findSlots } from "@serdeo/domain/availability"
import { Hono } from "hono"

import { currency } from "../data/workspace"
import { allow, Problem, type Env } from "../http"

export const catalogRoutes = new Hono<Env>()
  .get("/services", allow("job.view"), (c) =>
    c.json(
      c
        .get("session")
        .workspace.services.map(({ id, name, duration, price }) => ({
          id,
          name,
          duration,
          price,
          currency,
        })),
    ),
  )
  .get("/technicians", allow("job.view"), (c) =>
    c.json(
      c.get("session").workspace.technicians.map(({ id, name }) => ({
        id,
        name,
      })),
    ),
  )
  .get("/customers/options", allow("job.view"), (c) =>
    c.json(c.get("session").workspace.customers),
  )
  .get("/availability", allow("job.view"), (c) => {
    const { workspace } = c.get("session")
    const serviceId = id.parse(c.req.query("serviceId"))
    const date = isoDate.parse(c.req.query("date"))
    const service = workspace.services.find((s) => s.id === serviceId)
    if (!service) throw new Problem("not-found")
    return c.json(
      findSlots(workspace.calendar(), service, date, workspace.earliest(date)),
    )
  })
