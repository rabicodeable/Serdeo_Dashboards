import { paymentMethods } from "@serdeo/contracts/billing"
import { type Report } from "@serdeo/contracts/report"
import { sources } from "@serdeo/contracts/source"

import { balanceOf } from "./billing"
import { toPayments } from "./billing-view"
import { dayFromToday } from "./dates"
import { currency, type Workspace } from "./workspace"

const sum = <T>(rows: T[], read: (row: T) => number) =>
  rows.reduce((total, row) => total + read(row), 0)

const biggestFirst = <T extends { value: number }>(rows: T[]) =>
  rows.filter(({ value }) => value > 0).sort((a, b) => b.value - a.value)

/** All figures of one period. The real API reads them with a few SQL queries. */
export function createReport(
  workspace: Workspace,
  length: number,
  withAdvanced: boolean,
): Report {
  const { jobs, quotes, leads, services, technicians, customers } = workspace
  const during = (from: number, to: number) => {
    const [first, last] = [dayFromToday(from + 1), dayFromToday(to)]
    return (date: string) => date >= first && date <= last
  }
  const now = during(-length, 0)
  const earlier = during(-2 * length, -length)

  const payments = toPayments(workspace)
    .filter(({ status }) => status !== "failed")
    .map((payment) => ({ ...payment, net: payment.amount - payment.refunded }))
  const current = payments.filter(({ date }) => now(date))

  const booked = jobs.filter(
    ({ date, status }) => now(date) && status !== "cancelled",
  )
  const completed = booked.filter(
    ({ status }) => status === "completed" || status === "closed",
  )
  const owed = workspace.invoices
    .map((invoice) => balanceOf(invoice))
    .filter((balance) => balance > 0)
  const newLeads = leads.filter(({ created }) => now(created))
  const sentQuotes = quotes.filter(
    ({ created, status }) => now(created) && status !== "draft",
  )
  const active = new Set(booked.map(({ customerId }) => customerId))
  const before = new Set(
    jobs
      .filter(({ date }) => date < dayFromToday(1 - length))
      .map(({ customerId }) => customerId),
  )

  return {
    currency,
    days: Array.from({ length }, (_, index) => {
      const date = dayFromToday(index - length + 1)
      return {
        date,
        income: sum(
          current.filter((payment) => payment.date === date),
          ({ net }) => net,
        ),
        bookings: booked.filter((job) => job.date === date).length,
      }
    }),
    before: {
      income: sum(
        payments.filter(({ date }) => earlier(date)),
        ({ net }) => net,
      ),
      bookings: jobs.filter(
        ({ date, status }) => earlier(date) && status !== "cancelled",
      ).length,
    },
    completed: completed.length,
    cancelled: jobs.filter(
      ({ date, status }) => now(date) && status === "cancelled",
    ).length,
    averageJob: completed.length
      ? Math.round(sum(completed, ({ price }) => price) / completed.length)
      : 0,
    unpaid: { count: owed.length, amount: sum(owed, (balance) => balance) },
    methods: biggestFirst(
      paymentMethods.map((id) => ({
        id,
        value: sum(
          current.filter(({ method }) => method === id),
          ({ net }) => net,
        ),
      })),
    ),
    services: biggestFirst(
      services.map(({ id, name }) => ({
        id,
        name,
        value: sum(
          completed.filter(({ serviceId }) => serviceId === id),
          ({ price }) => price,
        ),
      })),
    ),
    advanced: withAdvanced
      ? {
          leads: newLeads.length,
          quotes: sentQuotes.length,
          approved: sentQuotes.filter(({ status }) => status === "approved")
            .length,
          sources: biggestFirst(
            sources.map((id) => ({
              id,
              value: booked.filter(({ source }) => source === id).length,
            })),
          ),
          team: technicians.map(({ id, name }) => {
            const own = booked.filter(({ technicianId }) => technicianId === id)
            const done = own.filter((job) => completed.includes(job))
            return {
              id,
              name,
              jobs: own.length,
              completed: done.length,
              booked: sum(own, ({ duration }) => duration),
              value: sum(done, ({ price }) => price),
            }
          }),
          newCustomers: customers.filter(({ created }) => now(created)).length,
          activeCustomers: active.size,
          returningCustomers: [...active].filter((id) => before.has(id)).length,
          topCustomers: biggestFirst(
            customers.map(({ id, name }) => ({
              id,
              name,
              value: sum(
                current.filter(({ customer }) => customer.id === id),
                ({ net }) => net,
              ),
            })),
          ).slice(0, 5),
        }
      : null,
  }
}
