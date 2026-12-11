import { type Notification } from "@serdeo/contracts/notification"

import { ago } from "./talk"
import { type Operations } from "./operations"
import { type Platform } from "./platform"
import { currency, type Workspace } from "./workspace"

type Draft = Omit<Notification, "id" | "at" | "read">

/** Turns records into notifications, spread over the last days. The first few are unread. */
const spread = (drafts: Draft[], unread: number): Notification[] =>
  drafts.map((draft, index) => ({
    ...draft,
    id: String(index + 1),
    at: ago(12 + index * index * 55),
    read: index >= unread,
  }))

/* Made from the sample data, so every notification opens a real record. */

export function businessNotifications(workspace: Workspace): Notification[] {
  const name = (customerId: string) =>
    workspace.customers.find(({ id }) => id === customerId)?.name ?? ""
  const jobs = (status: string) =>
    workspace.jobs.filter((job) => job.status === status).slice(0, 2)
  const paid = workspace.invoices
    .flatMap((invoice) =>
      invoice.payments.map((payment) => ({ invoice, payment })),
    )
    .slice(-3)
    .reverse()

  return spread(
    [
      ...workspace.chats
        .filter(({ unread }) => unread > 0)
        .map((chat): Draft => ({
          kind: "message",
          ref: chat.id,
          subject: name(chat.customerId) || chat.visitor,
        })),
      ...jobs("review").map((job): Draft => ({
        kind: "job-done",
        ref: job.id,
        subject: job.number,
      })),
      ...paid.map(({ invoice, payment }): Draft => ({
        kind: payment.failed ? "payment-failed" : "payment",
        ref: invoice.id,
        subject: name(invoice.customerId),
        amount: { value: payment.amount, currency },
      })),
      ...jobs("awaiting").map((job): Draft => ({
        kind: "booking",
        ref: job.id,
        subject: name(job.customerId),
      })),
      ...workspace.quotes
        .filter(({ status }) => status === "approved")
        .slice(0, 2)
        .map((quote): Draft => ({
          kind: "quote-approved",
          ref: quote.id,
          subject: quote.number,
        })),
      ...workspace.leads
        .filter(({ status }) => status === "new")
        .slice(0, 2)
        .map((lead): Draft => ({
          kind: "lead",
          ref: lead.id,
          subject: lead.name,
        })),
      ...(workspace.reviews.sent
        ? [{ kind: "review", ref: "", subject: "Olivia Bennett" } as const]
        : []),
    ],
    4,
  )
}

export function platformNotifications(
  platform: Platform,
  operations: Operations,
): Notification[] {
  const businesses = platform.businesses
  const newest = businesses
    .toSorted((a, b) => b.joined.localeCompare(a.joined))
    .slice(0, 3)

  return spread(
    [
      ...operations.tickets
        .filter(({ status }) => status === "open")
        .slice(0, 3)
        .map((ticket): Draft => ({
          kind: "ticket",
          ref: ticket.id,
          subject: ticket.business.name,
        })),
      ...newest.map((business): Draft => ({
        kind: "business-joined",
        ref: business.id,
        subject: business.name.en,
      })),
      ...businesses
        .filter(({ status }) => status === "past-due")
        .slice(0, 3)
        .map((business): Draft => ({
          kind: "billing-failed",
          ref: business.id,
          subject: business.name.en,
        })),
    ],
    3,
  )
}
