import { type Dashboard } from "@serdeo/contracts/dashboard"
import { Hono } from "hono"

import { balanceOf } from "../data/billing"
import { toPayments } from "../data/billing-view"
import { dayFromToday } from "../data/dates"
import { toJob } from "../data/job-view"
import { isDue } from "../data/office"
import { currency } from "../data/workspace"
import { allow, type Env } from "../http"

export const dashboardRoutes = new Hono<Env>().get(
  "/dashboard",
  allow("dashboard.view"),
  (c) => {
    const { workspace } = c.get("session")
    const { jobs } = workspace
    // Money comes from invoices and payments, never from the price of a job
    const payments = toPayments(workspace).filter(
      ({ status }) => status !== "failed",
    )
    const income = (test: (date: string) => boolean) =>
      payments
        .filter(({ date }) => test(date))
        .reduce((sum, { amount, refunded }) => sum + amount - refunded, 0)
    const unpaid = workspace.invoices
      .map((invoice) => balanceOf(invoice))
      .filter((balance) => balance > 0)

    const between = (from: number, to: number) =>
      jobs.filter(
        ({ date }) => date > dayFromToday(from) && date <= dayFromToday(to),
      )
    const count = (status: string) =>
      jobs.filter((job) => job.status === status).length

    return c.json({
      currency,
      income: Array.from({ length: 30 }, (_, index) => {
        const date = dayFromToday(index - 29)
        return { date, amount: income((day) => day === date) }
      }),
      incomeBefore: income(
        (day) => day > dayFromToday(-60) && day <= dayFromToday(-30),
      ),
      jobsThisMonth: between(-30, 0).length,
      jobsMonthBefore: between(-60, -30).length,
      unpaid: {
        count: unpaid.length,
        amount: unpaid.reduce((sum, balance) => sum + balance, 0),
      },
      toCheck: count("review"),
      toConfirm: count("awaiting"),
      followUps: workspace.leads.filter(isDue).length,
      today: jobs
        .filter(({ date }) => date === dayFromToday(0))
        .sort((a, b) => a.start - b.start)
        .map((job) => toJob(workspace, job)),
      checklist: [
        { id: "business", done: workspace.setup.saved.has("business") },
        { id: "services", done: workspace.services.length > 0 },
        { id: "hours", done: workspace.setup.saved.has("hours") },
        { id: "customers", done: workspace.customers.length > 0 },
        { id: "team", done: workspace.technicians.length > 0 },
        { id: "payments", done: workspace.settings.connections.card },
        { id: "whatsapp", done: workspace.settings.connections.whatsapp },
      ],
    } satisfies Dashboard)
  },
)
