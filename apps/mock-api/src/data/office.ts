import { type Lead } from "@serdeo/contracts/lead"
import { type Settings } from "@serdeo/contracts/settings"
import { type WeekHours } from "@serdeo/contracts/team"

import { dayFromToday } from "./dates"

/* Leads, opening hours and settings. All people are invented. */

export type StoredLead = Omit<Lead, "currency">

export const isOpen = ({ status }: Pick<Lead, "status">) =>
  status !== "won" && status !== "lost"

/** Open, and its follow-up day is today or has passed. */
export const isDue = (lead: Pick<Lead, "status" | "followUp">) =>
  isOpen(lead) && !!lead.followUp && lead.followUp <= dayFromToday(0)

export const openWeek = (
  from: number,
  to: number,
  days = [0, 1, 2, 3, 4, 5, 6],
): WeekHours =>
  Array.from({ length: 7 }, (_, day) => ({
    open: days.includes(day),
    from,
    to,
  }))

/** As the availability engine wants it: only open days. */
export const toHours = (week: WeekHours) =>
  Object.fromEntries(
    week.flatMap(({ open, from, to }, day) =>
      open ? [[day, [from, to] as const]] : [],
    ),
  )

const rows: [
  string,
  string,
  Lead["source"],
  Lead["status"],
  number,
  number,
  string,
][] = [
  [
    "Hannah Brooks",
    "New bathroom, two sinks and a shower",
    "page",
    "new",
    420_000,
    0,
    "",
  ],
  [
    "Omar Farouk",
    "تركيب مكيف جديد لغرفتين",
    "whatsapp",
    "new",
    260_000,
    -1,
    "",
  ],
  [
    "Riverside Cafe",
    "Kitchen drain is slow every week",
    "ai",
    "contacted",
    38_000,
    -2,
    "",
  ],
  [
    "Ben Foster",
    "Replace a 12 year old water heater",
    "widget",
    "contacted",
    145_000,
    -4,
    "",
  ],
  [
    "Amira Saleh",
    "Yearly AC service for a small office",
    "whatsapp",
    "quoted",
    88_000,
    -6,
    "",
  ],
  [
    "Peak Fitness",
    "Four showers with low pressure",
    "manual",
    "quoted",
    175_000,
    -9,
    "",
  ],
  [
    "Sophie Turner",
    "Leak below the kitchen sink",
    "page",
    "won",
    14_900,
    -14,
    "",
  ],
  [
    "George Palmer",
    "Move the gas line",
    "widget",
    "lost",
    96_000,
    -18,
    "We do not work on gas",
  ],
]

export const sampleLeads = (): StoredLead[] =>
  rows.map(([name, need, source, status, value, day, lostReason], index) => ({
    id: String(index + 1),
    name,
    need,
    source,
    status,
    value,
    lostReason,
    phone: `+1 512 555 02${10 + index}`,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@mail.example`,
    created: dayFromToday(day),
    followUp: status === "contacted" ? dayFromToday(index - 2) : "",
    followUpNote: status === "contacted" ? "Call about the price" : "",
    customerId: status === "won" ? "6" : "",
  }))

/** A new business fills in its own details and connects its own accounts. */
export const sampleSettings = (name: string, empty: boolean): Settings => ({
  profile: {
    name,
    phone: empty ? "" : "+1 512 555 0100",
    email: empty ? "" : "office@blueflow.example",
    address: empty ? "" : "2200 E Cesar Chavez St, Austin, 78702",
    taxNumber: empty ? "" : "74-5550199",
  },
  hours: { hours: openWeek(480, 1080), holidays: [] },
  booking: {
    autoConfirm: true,
    noticeHours: 2,
    daysAhead: 60,
    cancelHours: 24,
  },
  documents: { taxRate: 825, quoteDays: 30, invoiceDays: 14 },
  connections: { card: !empty, whatsapp: !empty },
  plan: {
    current: "pro",
    renews: dayFromToday(19),
    currency: "USD",
    prices: { starter: 3900, business: 8900, pro: 16_900 },
    usage: [
      { id: "aiCredits", used: 1640, limit: 2000 },
      { id: "messages", used: 1260, limit: 3000 },
      { id: "campaigns", used: 1, limit: 4 },
    ],
  },
  devices: [
    {
      id: "1",
      name: "Chrome, Windows",
      place: "Austin",
      at: new Date().toISOString(),
      current: true,
    },
    {
      id: "2",
      name: "Safari, iPhone",
      place: "Austin",
      at: new Date(Date.now() - 7_200_000).toISOString(),
      current: false,
    },
    {
      id: "3",
      name: "Chrome, Mac",
      place: "Dallas",
      at: new Date(Date.now() - 400_000_000).toISOString(),
      current: false,
    },
  ],
})
