import { type Dashboard } from "@serdeo/contracts/dashboard"
import { taxOn } from "@serdeo/domain/tax"
import { Hono } from "hono"

import { dayFromToday } from "../data/dates"
import { toJob } from "../data/job-view"
import { currency, taxRate } from "../data/workspace"
import { allow, type Env } from "../http"

export const dashboardRoutes = new Hono<Env>().get(
  "/dashboard",
  allow("dashboard.view"),
  (c) => {
    const { workspace } = c.get("session")
    const { jobs } = workspace
    const withTax = (amount: number) => amount + taxOn(amount, taxRate)
    const sum = (rows: typeof jobs) =>
      rows.reduce((total, { price }) => total + withTax(price), 0)

    const between = (from: number, to: number) =>
      jobs.filter(
        ({ date }) => date > dayFromToday(from) && date <= dayFromToday(to),
      )
    const paid = (rows: typeof jobs) =>
      rows.filter(({ status }) => status === "closed")
    const unpaid = jobs.filter(({ status }) => status === "completed")
    const count = (status: string) =>
      jobs.filter((job) => job.status === status).length

    return c.json({
      currency,
      income: Array.from({ length: 30 }, (_, index) => {
        const date = dayFromToday(index - 29)
        return { date, amount: sum(paid(jobs).filter((j) => j.date === date)) }
      }),
      incomeBefore: sum(paid(between(-60, -30))),
      jobsThisMonth: between(-30, 0).length,
      jobsMonthBefore: between(-60, -30).length,
      unpaid: { count: unpaid.length, amount: sum(unpaid) },
      toCheck: count("review"),
      toConfirm: count("awaiting"),
      today: jobs
        .filter(({ date }) => date === dayFromToday(0))
        .sort((a, b) => a.start - b.start)
        .map((job) => toJob(workspace, job)),
    } satisfies Dashboard)
  },
)
