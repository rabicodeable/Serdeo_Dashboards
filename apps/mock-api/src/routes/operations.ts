import { requestInput } from "@serdeo/contracts/operations"
import {
  couponInput,
  planLimitsInput,
  priceInput,
} from "@serdeo/contracts/pricing"
import { platformRules, staffInput } from "@serdeo/contracts/staff"
import {
  ticketReply,
  ticketStaffInput,
  type TicketDetails,
} from "@serdeo/contracts/ticket"
import { Hono, type Context } from "hono"
import { randomUUID } from "node:crypto"
import { z } from "zod"

import { dayFromToday } from "../data/dates"
import { sampleHealth } from "../data/operations"
import { isPaying } from "../data/platform"
import { ago } from "../data/talk"
import { addReply } from "../data/tickets"
import { allow, body, Problem, record, type Env } from "../http"
import { answerList } from "../list"
import { findTicket, listTickets } from "./support"

const data = (c: Context<Env>) => c.get("session").operations

const find = <T extends { id: string }>(c: Context, rows: T[]) => {
  const row = rows.find(({ id }) => id === c.req.param("id"))
  if (!row) throw new Problem("not-found")
  return row
}

const add = (total: number, value: number) => total + value

const isUsable = ({
  active,
  until,
  uses,
  maxUses,
}: {
  active: boolean
  until: string
  uses: number
  maxUses: number
}) => active && until >= dayFromToday(0) && (!maxUses || uses < maxUses)

const checkCode = (c: Context<Env>, code: string, ownId?: string) => {
  if (data(c).coupons.some((row) => row.code === code && row.id !== ownId)) {
    throw new Problem("code-taken")
  }
}

const readTicket = (c: Context<Env>): TicketDetails =>
  findTicket(c, data(c).tickets)

export const operationsRoutes = new Hono<Env>()
  .get("/subscriptions", allow("platform.billing.view"), (c) =>
    answerList(c, data(c).issues(), {
      views: {
        "past-due": ({ state }) => state === "past-due",
        ending: ({ state }) => state === "ending",
        cancelled: ({ state }) => state === "cancelled",
      },
      search: ({ name }) => [name.en, name.ar],
      sorts: {
        date: ({ date }) => date,
        monthly: ({ monthly }) => monthly,
        name: ({ name }) => name.en,
      },
      filters: { reason: ({ reason }) => reason },
    }),
  )
  .get("/subscriptions/figures", allow("platform.billing.view"), (c) => {
    const { businesses } = c.get("session").platform
    const paying = businesses.filter(isPaying)
    const pastDue = paying.filter(({ status }) => status === "past-due")
    const ended = businesses.filter(({ status }) => status === "ended").length
    const left = data(c)
      .issues()
      .filter(
        ({ state, date }) => state === "cancelled" && date > dayFromToday(-30),
      ).length
    const fresh = paying.filter(
      ({ joined }) => joined > dayFromToday(-120),
    ).length
    return c.json({
      paying: paying.length,
      pastDue: {
        count: pastDue.length,
        amount: pastDue.map(({ monthly }) => monthly).reduce(add, 0),
      },
      churn: Math.round((left / paying.length) * 10_000),
      conversion: Math.round((fresh / (fresh + ended)) * 10_000),
    })
  })

  .get("/prices", allow("platform.billing.view"), (c) => c.json(data(c).prices))
  .patch("/prices/:id", allow("platform.billing.manage"), async (c) => {
    const price = find(c, data(c).prices)
    const { reason, ...input } = await body(c, priceInput)
    if (input.version !== price.version) throw new Problem("conflict")
    Object.assign(price, input, { version: price.version + 1, sync: "live" })
    record(c, "price-changed", price.id, reason)
    return c.json(price)
  })
  .post("/prices/:id/retry", allow("platform.billing.manage"), (c) => {
    const price = find(c, data(c).prices)
    price.sync = "live"
    return c.json(price)
  })
  .get("/plans", allow("platform.billing.view"), (c) => c.json(data(c).limits))
  .patch("/plans/:id", allow("platform.billing.manage"), async (c) => {
    const plan = find(c, data(c).limits)
    Object.assign(plan, await body(c, planLimitsInput))
    record(c, "limits-changed", plan.id)
    return c.json(plan)
  })
  .get("/coupons", allow("platform.billing.view"), (c) =>
    answerList(c, data(c).coupons, {
      views: { usable: isUsable, ended: (coupon) => !isUsable(coupon) },
      search: ({ code }) => [code],
      sorts: {
        until: ({ until }) => until,
        code: ({ code }) => code,
        uses: ({ uses }) => uses,
      },
    }),
  )
  .post("/coupons", allow("platform.billing.manage"), async (c) => {
    const input = await body(c, couponInput)
    checkCode(c, input.code)
    const coupon = { ...input, id: randomUUID(), uses: 0, active: true }
    data(c).coupons.push(coupon)
    record(c, "coupon-saved", coupon.code)
    return c.json(coupon, 201)
  })
  .patch("/coupons/:id", allow("platform.billing.manage"), async (c) => {
    const coupon = find(c, data(c).coupons)
    const input = await body(c, couponInput)
    checkCode(c, input.code, coupon.id)
    Object.assign(coupon, input)
    record(c, "coupon-saved", coupon.code)
    return c.json(coupon)
  })
  .post("/coupons/:id/active", allow("platform.billing.manage"), async (c) => {
    const coupon = find(c, data(c).coupons)
    coupon.active = (await body(c, z.object({ active: z.boolean() }))).active
    record(c, "coupon-saved", coupon.code)
    return c.json(coupon)
  })

  .get("/usage", allow("platform.usage.view"), (c) =>
    answerList(c, data(c).usage(), {
      views: {
        all: () => true,
        unusual: ({ spike }) => spike !== null,
        near: ({ assistant, assistantLimit }) =>
          assistantLimit > 0 && assistant / assistantLimit >= 0.8,
      },
      search: ({ name }) => [name.en, name.ar],
      sorts: {
        cost: ({ cost }) => cost,
        assistant: ({ assistant }) => assistant,
        messages: ({ messages }) => messages,
        storage: ({ storage }) => storage,
        name: ({ name }) => name.en,
      },
      filters: { plan: ({ plan }) => plan },
    }),
  )
  .get("/usage/figures", allow("platform.usage.view"), (c) => {
    const rows = data(c).usage()
    const sum = (key: "assistant" | "messages" | "emails" | "cost") =>
      rows.map((row) => row[key]).reduce(add, 0)
    return c.json({
      assistant: sum("assistant"),
      messages: sum("messages"),
      emails: sum("emails"),
      cost: sum("cost"),
    })
  })

  .get("/integrations", allow("platform.health.view"), (c) => {
    const { businesses } = c.get("session").platform
    const { failed } = data(c)
    const using = (test: (row: (typeof businesses)[number]) => boolean) =>
      businesses.filter(test).length
    const problems = (id: string) =>
      failed.filter(({ provider }) => provider === id).length
    const gulf = (country: string) => ["SA", "AE", "KW"].includes(country)
    return c.json({
      providers: [
        {
          id: "whatsapp",
          connected: using(({ whatsapp }) => whatsapp === "connected"),
          problems: using(({ whatsapp }) => whatsapp === "error"),
          last: ago(1),
        },
        {
          id: "stripe",
          connected: using((row) => isPaying(row) && !gulf(row.country)),
          problems: problems("stripe"),
          last: ago(3),
        },
        {
          id: "tap",
          connected: using((row) => isPaying(row) && gulf(row.country)),
          problems: problems("tap"),
          last: ago(7),
        },
        {
          id: "email",
          connected: businesses.length,
          problems: 0,
          last: ago(2),
        },
      ],
      failed,
    })
  })
  .post("/integrations/:id/retry", allow("platform.health.manage"), (c) => {
    const { failed } = data(c)
    failed.splice(failed.indexOf(find(c, failed)), 1)
    return c.json({})
  })
  .get("/health", allow("platform.health.view"), (c) => c.json(sampleHealth()))

  .get("/requests", allow("platform.marketing.view"), (c) =>
    answerList(c, data(c).requests, {
      views: {
        open: ({ status }) => status !== "won" && status !== "lost",
        won: ({ status }) => status === "won",
        lost: ({ status }) => status === "lost",
      },
      search: ({ name, company, email }) => [name, company, email],
      sorts: {
        created: ({ created }) => created,
        name: ({ name }) => name,
      },
      filters: { kind: ({ kind }) => kind },
    }),
  )
  .get("/requests/funnel", allow("platform.marketing.view"), (c) => {
    const recent = c
      .get("session")
      .platform.businesses.filter(({ joined }) => joined > dayFromToday(-45))
    return c.json({
      visits: 8420,
      signUps: recent.length,
      paying: recent.filter(isPaying).length,
    })
  })
  .patch("/requests/:id", allow("platform.marketing.manage"), async (c) => {
    const request = find(c, data(c).requests)
    return c.json(Object.assign(request, await body(c, requestInput)))
  })

  .get("/tickets", allow("platform.support.view"), (c) =>
    listTickets(c, data(c).tickets),
  )
  .get("/tickets/:id", allow("platform.support.view"), (c) =>
    c.json(readTicket(c)),
  )
  .patch("/tickets/:id", allow("platform.support.manage"), async (c) =>
    c.json(Object.assign(readTicket(c), await body(c, ticketStaffInput))),
  )
  .post("/tickets/:id/reply", allow("platform.support.manage"), async (c) => {
    const ticket = readTicket(c)
    const { text } = await body(c, ticketReply)
    addReply(ticket, "serdeo", c.get("session").account.name, text)
    return c.json(ticket)
  })
  .post("/tickets/:id/notes", allow("platform.support.manage"), async (c) => {
    const ticket = readTicket(c)
    const { text } = await body(c, ticketReply)
    ticket.notes = [
      ...(ticket.notes ?? []),
      {
        id: randomUUID(),
        author: c.get("session").account.name,
        text,
        at: ago(0),
      },
    ]
    return c.json(ticket)
  })
  .post("/tickets/:id/close", allow("platform.support.manage"), (c) =>
    c.json(Object.assign(readTicket(c), { status: "closed" })),
  )

  .get("/rules", allow("platform.settings.view"), (c) => c.json(data(c).rules))
  .patch("/rules", allow("platform.settings.manage"), async (c) => {
    Object.assign(data(c).rules, await body(c, platformRules))
    record(c, "rules-changed", "")
    return c.json(data(c).rules)
  })
  .get("/staff", allow("platform.settings.view"), (c) => c.json(data(c).staff))
  .post("/staff", allow("platform.settings.manage"), async (c) => {
    const input = await body(c, staffInput)
    const { staff } = data(c)
    if (staff.some(({ email }) => email === input.email)) {
      throw new Problem("email-taken")
    }
    staff.push({
      ...input,
      id: randomUUID(),
      twoStep: false,
      active: true,
      lastSeen: null,
    })
    record(c, "staff-added", input.name)
    return c.json({}, 201)
  })
  .post("/staff/:id/active", allow("platform.settings.manage"), async (c) => {
    const { staff } = data(c)
    const person = find(c, staff)
    const { active } = await body(c, z.object({ active: z.boolean() }))
    const others = staff.filter(
      (other) => other.active && other.lastSeen && other.id !== person.id,
    )
    if (!active && !others.length) throw new Problem("last-admin")
    person.active = active
    record(c, "staff-changed", person.name)
    return c.json({})
  })
  .post("/staff/:id/reset", allow("platform.settings.manage"), (c) => {
    const person = find(c, data(c).staff)
    person.twoStep = false
    record(c, "two-step-reset", person.name)
    return c.json({})
  })
  .get("/audit", allow("platform.settings.view"), (c) =>
    answerList(c, data(c).log, {
      views: { all: () => true },
      search: ({ by, subject, reason }) => [by, subject, reason],
      sorts: { at: ({ at }) => at },
      filters: { type: ({ type }) => type },
    }),
  )
