import {
  audiences,
  campaignChannels,
  campaignInput,
  promoCodeInput,
  reviewForm,
} from "@serdeo/contracts/marketing"
import { reportRanges } from "@serdeo/contracts/report"
import { Hono, type Context } from "hono"
import { randomUUID } from "node:crypto"
import { z } from "zod"

import { dayFromToday } from "../data/dates"
import { audienceOf, type StoredPromoCode } from "../data/growth"
import { createReport } from "../data/report"
import { currency } from "../data/workspace"
import { allow, body, Problem, type Env } from "../http"
import { answerList } from "../list"

const workspaceOf = (c: Context<Env>) => c.get("session").workspace

function read<T extends { id: string }>(c: Context<Env>, rows: T[]) {
  const found = rows.find(({ id }) => id === c.req.param("id"))
  if (!found) throw new Problem("not-found")
  return found
}

async function readCampaign(c: Context<Env>) {
  const { when, date, ...input } = await body(c, campaignInput)
  const session = c.get("session")
  if (
    input.channel === "whatsapp" &&
    !session.features.includes("whatsapp-campaigns")
  ) {
    throw new Problem("plan-needed")
  }
  if (when === "later" && date <= dayFromToday(0)) throw new Problem("invalid")

  const { reached } = audienceOf(
    session.workspace,
    input.audience,
    input.channel,
  )
  if (when !== "draft" && !reached) throw new Problem("no-audience")
  return {
    ...input,
    status: ({ draft: "draft", later: "scheduled", now: "sent" } as const)[
      when
    ],
    date: when === "later" ? date : dayFromToday(0),
    results:
      when === "now"
        ? { sent: reached, opened: 0, bookings: 0, income: 0, left: 0 }
        : null,
  }
}

const isLive = ({ active, until, maxUses, uses }: StoredPromoCode) =>
  active && until >= dayFromToday(0) && (!maxUses || uses < maxUses)

/** Marketing and reports. */
export const growthRoutes = new Hono<Env>()
  .get("/campaigns", allow("marketing.view"), (c) =>
    answerList(
      c,
      workspaceOf(c).campaigns.map((campaign) => ({ ...campaign, currency })),
      {
        views: {
          all: () => true,
          draft: ({ status }) => status === "draft",
          scheduled: ({ status }) => status === "scheduled",
          sent: ({ status }) => status === "sent",
        },
        search: ({ name }) => [name],
        sorts: { date: ({ date }) => date, name: ({ name }) => name },
      },
    ),
  )
  .get("/campaigns/audience", allow("marketing.view"), (c) =>
    c.json(
      audienceOf(
        workspaceOf(c),
        z.enum(audiences).parse(c.req.query("audience")),
        z.enum(campaignChannels).parse(c.req.query("channel")),
      ),
    ),
  )
  .post("/campaigns", allow("marketing.manage"), async (c) => {
    const campaign = await readCampaign(c)
    workspaceOf(c).campaigns.unshift({ ...campaign, id: randomUUID() })
    return c.json({}, 201)
  })
  .patch("/campaigns/:id", allow("marketing.manage"), async (c) => {
    const campaign = read(c, workspaceOf(c).campaigns)
    if (campaign.status !== "draft") throw new Problem("conflict")
    Object.assign(campaign, await readCampaign(c))
    return c.json({})
  })
  .post("/campaigns/:id/cancel", allow("marketing.manage"), (c) => {
    const campaign = read(c, workspaceOf(c).campaigns)
    if (campaign.status !== "scheduled") throw new Problem("conflict")
    campaign.status = "cancelled"
    return c.json({})
  })

  .get("/promo-codes", allow("marketing.view"), (c) =>
    answerList(
      c,
      workspaceOf(c).promoCodes.map((code) => ({ ...code, currency })),
      {
        views: { active: isLive, ended: (code) => !isLive(code) },
        search: ({ code }) => [code],
        sorts: {
          code: ({ code }) => code,
          until: ({ until }) => until,
          uses: ({ uses }) => uses,
        },
      },
    ),
  )
  .post("/promo-codes", allow("marketing.manage"), async (c) => {
    const input = await body(c, promoCodeInput)
    const { promoCodes } = workspaceOf(c)
    if (promoCodes.some(({ code }) => code === input.code)) {
      throw new Problem("code-taken")
    }
    promoCodes.push({ ...input, id: randomUUID(), uses: 0, active: true })
    return c.json({}, 201)
  })
  .patch("/promo-codes/:id", allow("marketing.manage"), async (c) => {
    const { promoCodes } = workspaceOf(c)
    const promo = read(c, promoCodes)
    const input = await body(c, promoCodeInput)
    if (
      promoCodes.some((other) => other !== promo && other.code === input.code)
    ) {
      throw new Problem("code-taken")
    }
    Object.assign(promo, input)
    return c.json({})
  })
  .post("/promo-codes/:id/active", allow("marketing.manage"), async (c) => {
    const { active } = await body(c, z.object({ active: z.boolean() }))
    read(c, workspaceOf(c).promoCodes).active = active
    return c.json({})
  })

  .get("/reviews", allow("marketing.view"), (c) =>
    c.json(workspaceOf(c).reviews),
  )
  .patch("/reviews", allow("marketing.manage"), async (c) => {
    const { reviews } = workspaceOf(c)
    reviews.form = await body(c, reviewForm)
    return c.json(reviews)
  })

  .get("/reports", allow("report.view"), (c) => {
    const range = z.enum(reportRanges).catch("30").parse(c.req.query("range"))
    const { workspace, features } = c.get("session")
    return c.json(
      createReport(
        workspace,
        Number(range),
        features.includes("advanced-reports"),
      ),
    )
  })
