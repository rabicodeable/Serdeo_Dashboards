import {
  type Health,
  type Integrations,
  type Request,
  type SubscriptionIssue,
} from "@serdeo/contracts/operations"
import {
  type CountryPrice,
  type Coupon,
  type PlanLimits,
} from "@serdeo/contracts/pricing"
import {
  type AuditEntry,
  type PlatformRules,
  type StaffMember,
} from "@serdeo/contracts/staff"
import { type TicketDetails } from "@serdeo/contracts/ticket"
import { randomUUID } from "node:crypto"

import { dayFromToday, momentOn } from "./dates"
import { countries, isPaying, type StoredBusiness } from "./platform"
import { ago } from "./talk"
import { createTicket } from "./tickets"

/* What Serdeo staff work with. Invented, and counted from the sample businesses. */

const failedPayment = ["card-expired", "no-money", "declined"] as const
const leaving = ["price", "not-used", "missing-feature", "closed"] as const

const toIssue = (business: StoredBusiness): SubscriptionIssue[] => {
  const number = Number(business.id)
  const state =
    business.status === "past-due" || business.status === "cancelled"
      ? business.status
      : business.status === "active" && number % 9 === 0
        ? "ending"
        : null
  if (!state) return []

  const reasons = state === "past-due" ? failedPayment : leaving
  const days = {
    "past-due": -(number % 7),
    ending: 1 + (number % 28),
    cancelled: -(number % 60),
  }
  return [
    {
      id: business.id,
      name: business.name,
      country: business.country,
      plan: business.plan,
      monthly: Math.round(
        business.price * (countries[business.country]?.usd ?? 1),
      ),
      state,
      reason: reasons[number % reasons.length] ?? "price",
      date: dayFromToday(days[state]),
    },
  ]
}

const toUsage = (business: StoredBusiness) => {
  const number = Number(business.id)
  const messages =
    business.whatsapp === "none" ? 0 : 40 + ((number * 137) % 2300)
  const emails = 60 + ((number * 53) % 900)
  const { used, limit } = business.assistant
  return {
    id: business.id,
    name: business.name,
    plan: business.plan,
    assistant: used,
    assistantLimit: limit,
    messages,
    emails,
    storage: 120 + ((number * 911) % 18_000),
    cost: Math.round(used * 1.6 + messages * 0.7 + emails * 0.05),
    spike: limit && number % 31 === 0 ? 3 + (number % 3) : null,
  }
}

const requests = (): Request[] =>
  (
    [
      ["Lena Ortiz", "Ortiz Roofing", "US", "demo", "new", 0],
      ["Hassan Al Salem", "Al Salem Services", "KW", "demo", "new", 1],
      ["Graham Pike", "Pike Pools", "GB", "contact", "contacted", 2],
      ["Mia Larsson", "Larsson Cleaning", "AU", "demo", "booked", 4],
      ["Tariq Aziz", "Aziz Cooling", "AE", "contact", "won", 9],
      ["Beth Cho", "Cho Electric", "CA", "demo", "lost", 12],
    ] as const
  ).map(([name, company, country, kind, status, days], index) => ({
    id: String(index + 1),
    name,
    company,
    country,
    kind,
    status,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@mail.example`,
    message:
      kind === "demo"
        ? "We are a team of eight. Can you show us the calendar and WhatsApp?"
        : "Does Serdeo work with our accountant's software?",
    notes: "",
    created: dayFromToday(-days),
  }))

const tickets = (businesses: StoredBusiness[]): TicketDetails[] => {
  const about = (index: number) => {
    const { id, name, owner } = businesses[index] as StoredBusiness
    return { business: { id, name: name.en }, owner }
  }
  const list = (
    [
      [2041, 1, "The assistant gave an old price", "assistant", "urgent", 35],
      [2040, 9, "WhatsApp stopped working", "whatsapp", "high", 180],
      [
        2038,
        3,
        "Saturday is missing on my booking page",
        "bookings",
        "normal",
        1500,
      ],
      [
        2035,
        5,
        "I paid, why does it say payment failed?",
        "billing",
        "high",
        1700,
      ],
      [2022, 6, "How do I add my logo?", "other", "low", 8600],
    ] as const
  ).map(([id, index, subject, topic, priority, minutes]) => {
    const { business, owner } = about(index)
    return {
      ...createTicket(String(id), subject, topic, "open", business, [
        ["business", owner, `${subject}. Can you please look at it?`, minutes],
      ]),
      priority,
      assignee: "",
      notes: [],
    }
  })
  const last = list.at(-1)
  if (last) last.status = "closed"
  return list
}

export type Operations = ReturnType<typeof createOperations>

export function createOperations(businesses: StoredBusiness[]) {
  const failed: Integrations["failed"] = (
    [
      ["stripe", "invoice.payment_failed", 5, 3, "timeout", 42],
      ["whatsapp", "messages", 9, 5, "token", 130],
      ["tap", "charge.captured", 12, 2, "signature", 260],
    ] as const
  ).map(([provider, event, index, tries, error, minutes]) => {
    const { id, name } = businesses[index] as StoredBusiness
    return {
      id: `evt-${index}`,
      provider,
      event,
      business: { id, name },
      tries,
      error,
      at: ago(minutes),
    }
  })

  return {
    issues: () => businesses.flatMap(toIssue),
    usage: () =>
      businesses
        .filter((row) => isPaying(row) || row.status === "trial")
        .map(toUsage),

    prices: Object.entries(countries).map(
      ([id, { currency, prices }]): CountryPrice => ({
        id,
        currency,
        starter: prices[0],
        business: prices[1],
        pro: prices[2],
        yearlyDiscount: 17,
        trialDays: 14,
        version: 1,
        sync: id === "AE" ? "failed" : "live",
      }),
    ),
    limits: [
      { id: "starter", assistant: 0, campaigns: 2, storage: 5, features: [] },
      {
        id: "business",
        assistant: 300,
        campaigns: 10,
        storage: 20,
        features: ["inbox", "whatsapp-campaigns", "advanced-reports"],
      },
      {
        id: "pro",
        assistant: 2000,
        campaigns: 50,
        storage: 50,
        features: [
          "inbox",
          "assistant",
          "whatsapp-campaigns",
          "advanced-reports",
        ],
      },
    ] as PlanLimits[],
    coupons: (
      [
        ["LAUNCH30", 30, 3, 200, 142, 50],
        ["PARTNER20", 20, 12, 50, 50, 120],
        ["SPRING15", 15, 1, 0, 88, -150],
      ] as const
    ).map(([code, percent, months, maxUses, uses, days], index): Coupon => ({
      id: String(index + 1),
      code,
      percent,
      months,
      maxUses,
      uses,
      until: dayFromToday(days),
      active: true,
    })),

    failed,
    requests: requests(),
    tickets: tickets(businesses),

    staff: [
      {
        id: "1",
        name: "Alex Morgan",
        email: "admin@serdeo.example",
        twoStep: true,
        active: true,
        lastSeen: ago(0),
      },
      {
        id: "2",
        name: "Omar Siddiq",
        email: "omar@serdeo.example",
        twoStep: true,
        active: true,
        lastSeen: ago(130),
      },
    ] as StaffMember[],
    rules: {
      graceDays: 7,
      warnPercent: 80,
      spikeTimes: 3,
      viewMinutes: 30,
      creditMonths: 12,
    } as PlatformRules,
    log: [
      {
        id: randomUUID(),
        type: "price-changed",
        by: "Omar Siddiq",
        at: momentOn(dayFromToday(-2), 640),
        subject: "SA",
        reason: "Yearly review",
      },
      {
        id: randomUUID(),
        type: "trial-extended",
        by: "Alex Morgan",
        at: momentOn(dayFromToday(-7), 700),
        subject: businesses[2]?.name.en ?? "",
        reason: "The owner was on holiday",
      },
    ] as AuditEntry[],
  }
}

export const sampleHealth = (): Health => ({
  parts: [
    { id: "app", status: "ok", uptime: 9998, response: 120 },
    { id: "api", status: "ok", uptime: 9996, response: 85 },
    { id: "database", status: "ok", uptime: 10_000, response: 9 },
    { id: "queue", status: "ok", uptime: 9999, response: 14 },
    { id: "whatsapp", status: "slow", uptime: 9941, response: 1840 },
    { id: "payments", status: "ok", uptime: 9997, response: 310 },
    { id: "assistant", status: "ok", uptime: 9978, response: 920 },
  ],
  days: Array.from({ length: 14 }, (_, index) => ({
    date: dayFromToday(index - 13),
    errors: [3, 5, 2, 4, 6, 3, 2, 21, 8, 3, 4, 2, 5, 3][index] ?? 0,
  })),
  queue: 12,
  backup: momentOn(dayFromToday(0), 180),
  version: "1.4.2",
})
