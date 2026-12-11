import { invoiceDetails, invoiceList } from "@serdeo/contracts/billing"
import { settings } from "@serdeo/contracts/settings"
import { jobDetails, jobList } from "@serdeo/contracts/job"
import { session } from "@serdeo/contracts/auth"
import { describe, expect, it } from "vitest"

import { createApp } from "./app"

const app = createApp()
const password = "Serdeo-demo-1"

const post = (path: string, data: unknown = {}, cookie = "") =>
  app.request(path, {
    method: "POST",
    body: JSON.stringify(data),
    headers: { cookie, "x-serdeo-client": "web" },
  })

const get = (path: string, cookie = "") =>
  app.request(path, { headers: { cookie } })

const signIn = async (email = "owner@serdeo.example") => {
  const response = await post("/auth/sign-in", { email, password })
  return response.headers.get("set-cookie")?.split(";")[0] ?? ""
}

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
        headers: { cookie, "x-serdeo-client": "web" },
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
