import { customerList, importCheck } from "@serdeo/contracts/customer"
import { setup } from "@serdeo/contracts/setup"
import { invoiceDetails, invoiceList } from "@serdeo/contracts/billing"
import { settings } from "@serdeo/contracts/settings"
import { jobDetails, jobList } from "@serdeo/contracts/job"
import { session } from "@serdeo/contracts/auth"
import { leadBoard, leadList } from "@serdeo/contracts/lead"
import { dashboard } from "@serdeo/contracts/dashboard"
import { notifications } from "@serdeo/contracts/notification"
import { searchResults } from "@serdeo/contracts/search"
import { trackingBoard } from "@serdeo/contracts/tracking"
import { describe, expect, it } from "vitest"

import { createApp } from "./app"

const app = createApp()
const password = "Serdeo-demo-1"

const post = (path: string, data: unknown = {}, cookie = "") =>
  app.request(path, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      cookie,
      "x-serdeo-client": "web",
      "content-type": "application/json",
    },
  })

const get = (path: string, cookie = "") =>
  app.request(path, { headers: { cookie } })

const signIn = async (email = "owner@serdeo.example") => {
  const response = await post("/auth/sign-in", { email, password })
  return response.headers.get("set-cookie")?.split(";")[0] ?? ""
}

describe("other websites", () => {
  it("cannot sign someone in or change anything with a plain form", async () => {
    const form = (path: string) =>
      app.request(path, {
        method: "POST",
        body: JSON.stringify({ email: "owner@serdeo.example", password }),
        headers: { "content-type": "text/plain" },
      })
    expect((await form("/auth/sign-in")).status).toBe(403)
    expect((await form("/public/documents/any/answer")).status).toBe(403)
  })
})

describe("sign-in", () => {
  it("asks staff for a code and gives each role its own permissions", async () => {
    const first = await post("/auth/sign-in", {
      email: "admin@serdeo.example",
      password,
    })
    expect(await first.json()).toEqual({ next: "app-code" })
    const step = first.headers.get("set-cookie")?.split(";")[0] ?? ""
    expect((await get("/session", step)).status).toBe(401)

    const wrong = await post("/auth/verify", { code: "000000" }, step)
    expect(wrong.status).toBe(422)

    const done = await post("/auth/verify", { code: "123456" }, step)
    const cookie =
      done.headers.getSetCookie().find((c) => c.startsWith("session=")) ?? ""
    const admin = session.parse(await (await get("/session", cookie)).json())
    expect(admin.business).toBeNull()
    expect((await get("/jobs", cookie)).status).toBe(403)
  })

  it("stops password guessing", async () => {
    const guess = () =>
      post("/auth/sign-in", { email: "guess@serdeo.example", password: "x" })
    for (let n = 0; n < 5; n++) expect((await guess()).status).toBe(401)
    expect((await guess()).status).toBe(429)
  })
})

describe("jobs", () => {
  it("answers in the agreed shape, with filters and pages", async () => {
    const cookie = await signIn()
    const all = jobList.parse(await (await get("/jobs", cookie)).json())
    expect(all.items).toHaveLength(10)
    expect(all.total).toBe(128)

    const check = jobList.parse(
      await (await get("/jobs?view=check&q=olivia", cookie)).json(),
    )
    expect(check.items.every((job) => job.status === "review")).toBe(true)
    expect(check.items.length).toBeGreaterThan(0)
  })

  it("approves once only", async () => {
    const cookie = await signIn()
    const list = jobList.parse(
      await (await get("/jobs?view=check", cookie)).json(),
    )
    const path = `/jobs/${list.items[0]?.id}/approve`

    const done = jobDetails.parse(await (await post(path, {}, cookie)).json())
    expect(done.stage).toBe("link-sent")
    expect(done.total).toBe(done.price + done.tax)
    expect((await post(path, {}, cookie)).status).toBe(409)
  })

  it("does not change anything for read-only accounts or other websites", async () => {
    const locked = await signIn("readonly@serdeo.example")
    const refused = await post("/jobs/580/approve", {}, locked)
    expect(await refused.json()).toEqual({ code: "read-only" })

    const cookie = await signIn()
    const foreign = await app.request("/jobs/580/approve", {
      method: "POST",
      headers: { cookie },
    })
    expect(foreign.status).toBe(403)
  })

  it("books a free time and refuses it the second time", async () => {
    const cookie = await signIn()
    const day = new Date(Date.now() + 10 * 86_400_000)
      .toISOString()
      .slice(0, 10)
    const free = (await (
      await get(`/availability?serviceId=4&date=${day}`, cookie)
    ).json()) as { start: number; technicianIds: string[] }[]
    const slot = free[0]
    const input = {
      customerId: "1",
      serviceId: "4",
      date: day,
      start: String(slot?.start),
      technicianId: slot?.technicianIds[0],
      notes: "",
    }
    expect((await post("/jobs", input, cookie)).status).toBe(201)
    const again = await post("/jobs", input, cookie)
    expect(await again.json()).toEqual({ code: "time-taken" })
  })
})

describe("settings", () => {
  it("never changes an issued invoice when the tax or address changes", async () => {
    const cookie = await signIn()
    const read = async (path: string) => (await get(path, cookie)).json()
    const { items } = invoiceList.parse(await read("/invoices?view=unpaid"))
    const path = `/invoices/${items[0]?.id}`
    const before = invoiceDetails.parse(await read(path))

    const { profile, documents } = settings.parse(await read("/settings"))
    const change = (form: string, data: unknown) =>
      app.request(`/settings/${form}`, {
        method: "PATCH",
        body: JSON.stringify(data),
        headers: {
          cookie,
          "x-serdeo-client": "web",
          "content-type": "application/json",
        },
      })
    await change("profile", { ...profile, address: "New street 1" })
    const saved = await change("documents", { ...documents, taxRate: 0 })
    expect(saved.status).toBe(200)

    expect(invoiceDetails.parse(await read(path))).toEqual(before)
    expect((await change("constructor", {})).status).toBe(404)
  })
})

describe("super admin", () => {
  const signInAdmin = async () => {
    const first = await post("/auth/sign-in", {
      email: "admin@serdeo.example",
      password,
    })
    const step = first.headers.get("set-cookie")?.split(";")[0] ?? ""
    const done = await post("/auth/verify", { code: "123456" }, step)
    return (
      done.headers.getSetCookie().find((c) => c.startsWith("session=")) ?? ""
    )
  }

  it("looks at a business without changing it, then leaves", async () => {
    const cookie = await signInAdmin()
    const list = (await (await get("/businesses", cookie)).json()) as {
      items: { id: string }[]
    }
    const path = `/businesses/${list.items[0]?.id}/view-as`
    const reason = "Owner asked for help"

    const wrong = await post(path, { reason, code: "000000" }, cookie)
    expect(wrong.status).toBe(422)
    expect((await post(path, { reason, code: "123456" }, cookie)).status).toBe(
      200,
    )

    const viewing = session.parse(await (await get("/session", cookie)).json())
    expect(viewing.viewing).not.toBeNull()
    expect((await get("/jobs", cookie)).status).toBe(200)
    const change = await post("/jobs/any/approve", {}, cookie)
    expect(await change.json()).toEqual({ code: "read-only" })

    expect((await post("/auth/stop-viewing", {}, cookie)).status).toBe(200)
    expect((await get("/jobs", cookie)).status).toBe(403)
  })

  it("never turns off the last admin who can sign in", async () => {
    const cookie = await signInAdmin()
    const staff = (await (await get("/platform/staff", cookie)).json()) as {
      id: string
    }[]
    const results = []
    for (const person of staff) {
      const response = await post(
        `/platform/staff/${person.id}/active`,
        { active: false },
        cookie,
      )
      results.push(response.status)
    }
    expect(results.at(-1)).toBe(409)
  })
})

describe("new business", () => {
  const patch = (path: string, data: unknown, cookie: string) =>
    app.request(path, {
      method: "PATCH",
      body: JSON.stringify(data),
      headers: {
        cookie,
        "x-serdeo-client": "web",
        "content-type": "application/json",
      },
    })

  it("saves each step of the set-up and moves to the next one", async () => {
    const step = await post("/auth/sign-up", {
      name: "Lina Haddad",
      business: "Haddad",
      email: "lina2@example.com",
      password,
    })
    const waiting = step.headers.get("set-cookie")?.split(";")[0] ?? ""
    const done = await post("/auth/verify", { code: "123456" }, waiting)
    const cookie =
      done.headers.getSetCookie().find((c) => c.startsWith("session=")) ?? ""

    const empty = setup.parse(await (await get("/setup", cookie)).json())
    expect(empty.next).toBe("business")

    const business = { name: "Haddad", trades: [], country: "KW", city: "" }
    expect((await patch("/setup/business", business, cookie)).status).toBe(422)
    const saved = setup.parse(
      await (
        await patch(
          "/setup/business",
          { ...business, trades: ["hvac"], city: "Kuwait City" },
          cookie,
        )
      ).json(),
    )
    expect(saved).toMatchObject({ next: "services", currency: "KWD" })
    expect((await patch("/setup/plan", {}, cookie)).status).toBe(404)
  })
})

describe("customer import", () => {
  it("checks every row and never trusts the first check", async () => {
    const cookie = await signIn()
    const row = {
      name: "Nora Price",
      phone: "512 555 0161",
      email: "",
      address: "",
    }
    const rows = [
      row,
      { ...row, name: "Olivia B.", phone: "+1 (512) 555-0121" },
      { ...row, name: "" },
      { ...row, name: "Nora Again" },
    ]
    const check = importCheck.parse(
      await (await post("/customers/import/check", rows, cookie)).json(),
    )
    expect(check.map(({ result, problem }) => problem ?? result)).toEqual([
      "new",
      "exists",
      "name",
      "repeated",
    ])
    expect(check[0]?.phone).toBe("+15125550161")

    const result = await post(
      "/customers/import",
      { rows, existing: "skip" },
      cookie,
    )
    expect(await result.json()).toEqual({ added: 1, updated: 0, skipped: 3 })
    const found = customerList.parse(
      await (await get("/customers?q=nora", cookie)).json(),
    )
    expect(found.items[0]).toMatchObject({ source: "import", marketing: false })
  })
})

describe("notifications and search", () => {
  const list = async (cookie: string) =>
    notifications.parse(await (await get("/notifications", cookie)).json())

  it("keeps read notifications read, for this sign-in only", async () => {
    const cookie = await signIn()
    const first = await list(cookie)
    expect(first.unread).toBe(4)
    const [one] = first.items
    await post("/notifications/read", { ids: [one?.id] }, cookie)
    expect((await list(cookie)).unread).toBe(3)
    await post("/notifications/read", {}, cookie)
    expect((await list(cookie)).unread).toBe(0)
    expect((await list(await signIn())).unread).toBe(4)
  })

  it("finds only what the person may see", async () => {
    const find = async (q: string, cookie: string) =>
      searchResults.parse(
        await (await get(`/search?q=${encodeURIComponent(q)}`, cookie)).json(),
      )
    const owner = await signIn()
    const found = await find("olivia", owner)
    expect(found.some(({ kind }) => kind === "customer")).toBe(true)
    expect(found.every(({ title, detail }) => title || detail)).toBe(true)
    expect(await find("o", owner)).toEqual([])
    expect((await find("512", owner)).length).toBeGreaterThan(0)

    const first = await post("/auth/sign-in", {
      email: "admin@serdeo.example",
      password,
    })
    const step = first.headers.get("set-cookie")?.split(";")[0] ?? ""
    const done = await post("/auth/verify", { code: "123456" }, step)
    const admin =
      done.headers.getSetCookie().find((c) => c.startsWith("session=")) ?? ""
    const kinds = new Set((await find("ma", admin)).map(({ kind }) => kind))
    expect(kinds.has("customer")).toBe(false)
    expect(kinds.has("business")).toBe(true)
  })
})

describe("leads board", () => {
  const send = (path: string, data: unknown, cookie: string, method = "POST") =>
    app.request(path, {
      method,
      body: JSON.stringify(data),
      headers: {
        cookie,
        "x-serdeo-client": "web",
        "content-type": "application/json",
      },
    })
  const board = async (cookie: string) =>
    leadBoard.parse(await (await get("/leads/board", cookie)).json())
  const column = (all: Awaited<ReturnType<typeof board>>, status: string) =>
    all.find((c) => c.status === status)

  it("moves cards, asks why a lead was lost, and wins it with a job", async () => {
    const cookie = await signIn()
    const first = await board(cookie)
    expect(first.map(({ status }) => status)).toEqual([
      "new",
      "contacted",
      "quoted",
      "won",
      "lost",
    ])
    const [lead] = column(first, "new")?.items ?? []
    const path = `/leads/${lead?.id}`

    const noReason = await send(
      `${path}/status`,
      { status: "lost", lostReason: "" },
      cookie,
      "PATCH",
    )
    expect(noReason.status).toBe(422)
    await send(
      `${path}/status`,
      { status: "contacted", lostReason: "x" },
      cookie,
      "PATCH",
    )
    const moved = await board(cookie)
    expect(column(moved, "new")?.total).toBe(
      (column(first, "new")?.total ?? 0) - 1,
    )
    const card = column(moved, "contacted")?.items.find(
      (l) => l.id === lead?.id,
    )
    // A reason is kept only for lost leads
    expect(card?.lostReason).toBe("")

    await send(`${path}/convert`, { to: "quote" }, cookie)
    expect(
      column(await board(cookie), "quoted")?.items.some(
        (l) => l.id === lead?.id,
      ),
    ).toBe(true)
    const { customerId } = (await (
      await send(`${path}/convert`, { to: "job" }, cookie)
    ).json()) as { customerId: string }
    const won = column(await board(cookie), "won")?.items.find(
      (l) => l.id === lead?.id,
    )
    expect(won?.customerId).toBe(customerId)
  })

  it("counts follow-ups that are due, on Home and in the list", async () => {
    const cookie = await signIn()
    const home = dashboard.parse(await (await get("/dashboard", cookie)).json())
    const due = leadList.parse(
      await (await get("/leads?view=due", cookie)).json(),
    )
    expect(home.followUps).toBeGreaterThan(0)
    expect(due.total).toBe(home.followUps)
    expect(
      (await get("/leads/board", await signIn("readonly@serdeo.example")))
        .status,
    ).toBe(200)
    const readOnly = await signIn("readonly@serdeo.example")
    expect(
      (
        await send(
          `/leads/1/status`,
          { status: "won", lostReason: "" },
          readOnly,
          "PATCH",
        )
      ).status,
    ).toBe(403)
  })
})

describe("live tracking", () => {
  it("shows who is driving, who is at a job and who is free", async () => {
    const board = trackingBoard.parse(
      await (await get("/tracking", await signIn())).json(),
    )
    const states = new Set(board.technicians.map(({ state }) => state))
    expect(states).toEqual(
      new Set(["on-the-way", "on-site", "available", "off-duty"]),
    )

    const driving = board.technicians.find(
      ({ state }) => state === "on-the-way",
    )
    expect(driving?.job?.eta).toBeTruthy()
    expect(driving?.job?.route.length).toBeGreaterThan(1)
    // No place is shared off duty
    for (const person of board.technicians)
      if (person.state === "off-duty") expect(person.position).toBeNull()
  })

  it("is open to read-only accounts", async () => {
    const response = await get(
      "/tracking",
      await signIn("readonly@serdeo.example"),
    )
    expect(response.status).toBe(200)
  })

  it("needs a sign-in", async () => {
    expect((await get("/tracking")).status).toBe(401)
  })
})
