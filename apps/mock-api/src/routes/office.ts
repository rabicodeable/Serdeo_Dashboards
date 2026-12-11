import { leadInput } from "@serdeo/contracts/lead"
import { serviceInput } from "@serdeo/contracts/service"
import {
  connectionInput,
  connectionNames,
  passwordInput,
  planInput,
  settingsForms,
  type SettingsForm,
} from "@serdeo/contracts/settings"
import { memberInput } from "@serdeo/contracts/team"
import { Hono, type Context } from "hono"
import { randomUUID } from "node:crypto"
import { z } from "zod"

import { dayFromToday } from "../data/dates"
import { currency } from "../data/workspace"
import { allow, body, Problem, type Env } from "../http"
import { answerList } from "../list"
import { accounts } from "../sessions"

const workspaceOf = (c: Context<Env>) => c.get("session").workspace

function read<T extends { id: string }>(c: Context<Env>, rows: T[]) {
  const found = rows.find(({ id }) => id === c.req.param("id"))
  if (!found) throw new Problem("not-found")
  return found
}

const activeInput = z.object({ active: z.boolean() })
const open = ["awaiting", "confirmed", "scheduled", "progress", "hold"]

/** Jobs from today on that still need this person. */
const upcoming = (c: Context<Env>, technicianId: string) =>
  workspaceOf(c).jobs.filter(
    (job) =>
      job.technicianId === technicianId &&
      job.date >= dayFromToday(0) &&
      open.includes(job.status),
  ).length

/** Services, team, leads and settings. */
export const officeRoutes = new Hono<Env>()
  .get("/services", allow("service.view"), (c) =>
    answerList(
      c,
      workspaceOf(c).services.map((service) => ({ ...service, currency })),
      {
        views: {
          active: ({ active }) => active,
          archived: ({ active }) => !active,
        },
        search: ({ name }) => [name.en, name.ar],
        sorts: {
          name: ({ name }) => name.en,
          duration: ({ duration }) => duration,
          price: ({ price }) => price,
        },
        filters: { skill: ({ skill }) => skill },
      },
    ),
  )
  .post("/services", allow("service.manage"), async (c) => {
    const input = await body(c, serviceInput)
    workspaceOf(c).services.push({ ...input, id: randomUUID(), active: true })
    return c.json({}, 201)
  })
  .patch("/services/:id", allow("service.manage"), async (c) => {
    Object.assign(read(c, workspaceOf(c).services), await body(c, serviceInput))
    return c.json({})
  })
  .post("/services/:id/online", allow("service.manage"), async (c) => {
    const { active } = await body(c, activeInput)
    read(c, workspaceOf(c).services).online = active
    return c.json({})
  })
  .post("/services/:id/active", allow("service.manage"), async (c) => {
    const { active } = await body(c, activeInput)
    read(c, workspaceOf(c).services).active = active
    return c.json({})
  })

  .get("/team", allow("team.view"), (c) =>
    answerList(
      c,
      workspaceOf(c).technicians.map((person) => ({
        ...person,
        upcoming: upcoming(c, person.id),
      })),
      {
        views: {
          active: ({ active }) => active,
          inactive: ({ active }) => !active,
        },
        search: ({ name, phone, email }) => [name, phone, email],
        sorts: {
          name: ({ name }) => name,
          upcoming: (person) => person.upcoming,
        },
      },
    ),
  )
  .post("/team", allow("team.manage"), async (c) => {
    const input = await body(c, memberInput)
    workspaceOf(c).technicians.push({
      ...input,
      id: randomUUID(),
      active: true,
    })
    return c.json({}, 201)
  })
  .patch("/team/:id", allow("team.manage"), async (c) => {
    Object.assign(
      read(c, workspaceOf(c).technicians),
      await body(c, memberInput),
    )
    return c.json({})
  })
  .post("/team/:id/active", allow("team.manage"), async (c) => {
    const { active } = await body(c, activeInput)
    const person = read(c, workspaceOf(c).technicians)
    // Nobody would come to these visits
    if (!active && upcoming(c, person.id)) throw new Problem("has-jobs")
    person.active = active
    return c.json({})
  })

  .get("/leads", allow("lead.view"), (c) =>
    answerList(
      c,
      workspaceOf(c).leads.map((lead) => ({ ...lead, currency })),
      {
        views: {
          open: ({ status }) => status !== "won" && status !== "lost",
          new: ({ status }) => status === "new",
          contacted: ({ status }) => status === "contacted",
          quoted: ({ status }) => status === "quoted",
          won: ({ status }) => status === "won",
          lost: ({ status }) => status === "lost",
        },
        search: ({ name, phone, need }) => [name, phone, need],
        sorts: {
          created: ({ created }) => created,
          name: ({ name }) => name,
          followUp: ({ followUp }) => followUp || "9999",
          value: ({ value }) => value,
        },
        filters: { source: ({ source }) => source },
      },
    ),
  )
  .post("/leads", allow("lead.manage"), async (c) => {
    const input = await body(c, leadInput)
    workspaceOf(c).leads.unshift({
      ...input,
      id: randomUUID(),
      created: dayFromToday(0),
      customerId: "",
    })
    return c.json({}, 201)
  })
  .patch("/leads/:id", allow("lead.manage"), async (c) => {
    Object.assign(read(c, workspaceOf(c).leads), await body(c, leadInput))
    return c.json({})
  })
  .post("/leads/:id/convert", allow("customer.manage"), (c) => {
    const { customers, leads } = workspaceOf(c)
    const lead = read(c, leads)
    const digits = (phone: string) => phone.replace(/\D/g, "")
    // The same phone number is the same person
    let customer = customers.find(
      ({ phone }) => digits(phone) === digits(lead.phone),
    )
    if (!customer) {
      customer = {
        id: randomUUID(),
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        address: "",
        notes: lead.need,
        marketing: false,
        source: lead.source,
        created: dayFromToday(0),
      }
      customers.push(customer)
    }
    lead.status = "won"
    lead.customerId = customer.id
    return c.json({ customerId: customer.id })
  })

  .get("/settings", allow("settings.view"), (c) =>
    c.json(workspaceOf(c).settings),
  )
  .patch("/settings/:form", allow("settings.manage"), async (c) => {
    const form = c.req.param("form") as SettingsForm
    if (!Object.hasOwn(settingsForms, form)) throw new Problem("not-found")
    const session = c.get("session")
    Object.assign(
      session.workspace.settings[form],
      await body(c, settingsForms[form]),
    )
    session.account = {
      ...session.account,
      business: session.workspace.settings.profile.name,
    }
    return c.json(session.workspace.settings)
  })
  .post("/settings/connections/:name", allow("settings.manage"), async (c) => {
    const name = z.enum(connectionNames).parse(c.req.param("name"))
    const { connected } = await body(c, connectionInput)
    workspaceOf(c).settings.connections[name] = connected
    return c.json(workspaceOf(c).settings)
  })
  .post("/settings/plan", allow("settings.manage"), async (c) => {
    const { plan } = await body(c, planInput)
    workspaceOf(c).settings.plan.current = plan
    return c.json(workspaceOf(c).settings)
  })
  .post("/settings/password", allow(), async (c) => {
    const { account } = c.get("session")
    const input = await body(c, passwordInput)
    if (input.current !== account.password) {
      throw new Problem("password-wrong")
    }
    // The shared demo accounts keep their password, or the next visitor is locked out
    if (!account.email.endsWith("@serdeo.example")) {
      accounts.set(account.email, { ...account, password: input.password })
    }
    return c.json(workspaceOf(c).settings)
  })
  .post("/settings/devices/sign-out", allow(), (c) => {
    const { settings } = workspaceOf(c)
    settings.devices = settings.devices.filter(({ current }) => current)
    return c.json(settings)
  })
