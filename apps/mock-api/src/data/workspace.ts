import { type JobDetails, type JobStatus } from "@serdeo/contracts/job"
import { type Customer as CustomerView } from "@serdeo/contracts/customer"
import { sources } from "@serdeo/contracts/source"
import { type Localized } from "@serdeo/contracts/fields"
import { type ServiceRecord } from "@serdeo/contracts/service"
import { type TicketDetails } from "@serdeo/contracts/ticket"
import { type Member } from "@serdeo/contracts/team"
import { type Calendar } from "@serdeo/domain/availability"

import {
  addSampleBilling,
  type StoredInvoice,
  type StoredQuote,
} from "./billing"
import { sampleTickets } from "./tickets"
import {
  sampleCampaigns,
  samplePromoCodes,
  sampleReviews,
  type StoredCampaign,
  type StoredPromoCode,
} from "./growth"
import { dayFromToday, momentOn } from "./dates"
import {
  openWeek,
  sampleLeads,
  sampleSettings,
  toHours,
  type StoredLead,
} from "./office"
import { sampleAssistant, sampleChats, type StoredChat } from "./talk"
import { sampleSetup } from "./setup"

/* Sample data of one business. All people and figures are invented. */

export const currency = "USD"

type Service = Omit<ServiceRecord, "currency">
type Technician = Omit<Member, "upcoming">

type Customer = Pick<
  CustomerView,
  | "id"
  | "name"
  | "phone"
  | "email"
  | "address"
  | "notes"
  | "source"
  | "marketing"
  | "created"
>

type Visit = "waiting" | "on-the-way" | "working"

export type StoredJob = Pick<
  JobDetails,
  | "id"
  | "number"
  | "status"
  | "urgent"
  | "date"
  | "start"
  | "duration"
  | "price"
  | "address"
  | "notes"
  | "source"
  | "technicianNote"
  | "checklist"
  | "photos"
  | "events"
> & {
  serviceId: string
  customerId: string
  technicianId: string | null
  visit: Visit
}

const service = (
  id: string,
  en: string,
  ar: string,
  skill: Service["skill"],
  duration: number,
  price: number,
  more: Partial<Service> = {},
): Service => ({
  id,
  name: { en, ar },
  skill,
  priceType: "fixed",
  price,
  duration,
  buffer: 15,
  online: true,
  active: true,
  ...more,
})

const services: Service[] = [
  service("1", "Leak repair", "إصلاح تسرب", "plumbing", 60, 14_900),
  service("2", "Drain cleaning", "تنظيف المجاري", "plumbing", 90, 18_900),
  service(
    "3",
    "Water heater installation",
    "تركيب سخان ماء",
    "plumbing",
    240,
    128_000,
    { priceType: "from", online: false },
  ),
  service("4", "AC maintenance", "صيانة المكيف", "hvac", 90, 12_900),
  service("5", "Emergency callout", "زيارة طارئة", "plumbing", 60, 24_900),
]

const technician = (
  id: string,
  name: string,
  skills: Technician["skills"],
  hours: Technician["hours"],
  daysOff: string[] = [],
): Technician => ({
  id,
  name,
  skills,
  hours,
  daysOff,
  phone: `+1 512 555 014${id}`,
  email: `${name.toLowerCase().replace(" ", ".")}@blueflow.example`,
  active: true,
})

const technicians = [
  technician("1", "Ali Hassan", ["plumbing"], openWeek(480, 1080)),
  technician("2", "Maria Lopez", ["hvac"], openWeek(480, 1020)),
  technician("3", "James Reed", ["plumbing"], openWeek(540, 1080)),
  technician(
    "4",
    "Priya Shah",
    ["hvac", "plumbing"],
    openWeek(480, 1020, [1, 2, 3, 4, 5]),
    [dayFromToday(0)],
  ),
]

const customers: Customer[] = (
  [
    ["Olivia Bennett", "0121", "1204 Willow Creek Dr, 78745"],
    ["Marcus Hill", "0122", "88 Barton Springs Rd, 78704"],
    ["Layla Haddad", "0123", "510 Mays St, 78664"],
    ["Greenway Offices LLC", "0124", "700 Lavaca St, 78701"],
    ["Daniel Kim", "0125", "3307 Speedway, 78751"],
    ["Sophie Turner", "0126", "41 Cypress Ln, 78613"],
    ["Robert Nguyen", "0127", "915 E 6th St, 78702"],
    ["Harper Dental Clinic", "0128", "2400 Burnet Rd, 78757"],
    ["Emma Walsh", "0129", "620 Oltorf St, 78704"],
    ["Carlos Rivera", "0130", "17 Pecan St, 78660"],
    ["Grace Miller", "0131", "5012 Duval St, 78751"],
    ["Noah Patel", "0132", "2211 S Lamar Blvd, 78704"],
  ] as const
).map(([name, phone, address], index) => ({
  id: String(index + 1),
  name,
  phone: `+1 512 555 ${phone}`,
  address,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@mail.example`,
  notes:
    index === 3 ? "Call reception first. Parking is behind the building." : "",
  source: sources[index % sources.length] ?? "manual",
  marketing: index % 4 !== 3,
  created: dayFromToday(-8 - index * index * 5),
}))

const tasks: Localized[] = [
  { en: "Protect the floor and furniture", ar: "حماية الأرضية والأثاث" },
  { en: "Test the repair", ar: "اختبار الإصلاح" },
  { en: "Clean the work area", ar: "تنظيف مكان العمل" },
]

const finished: JobStatus[] = ["review", "completed", "closed"]

/** What has happened to a job by now, oldest first. */
function pastEvents(
  status: JobStatus,
  visit: Visit,
  day: string,
  start: number,
  technician?: string,
): StoredJob["events"] {
  const types: [StoredJob["events"][number]["type"], number][] = [
    ["created", -1500],
  ]
  const worked = finished.includes(status)
  if (technician) types.push(["assigned", -1440])
  if (worked || visit !== "waiting") types.push(["on-the-way", -20])
  if (worked || visit === "working") types.push(["arrived", 0], ["working", 5])
  if (worked) types.push(["work-done", 60])
  if (status === "completed" || status === "closed")
    types.push(["link-sent", 80])
  if (status === "closed") types.push(["paid", 140])
  if (status === "cancelled") types.push(["cancelled", -300])

  const byOffice = ["created", "assigned", "link-sent", "paid", "cancelled"]
  return types.map(([type, offset], index) => ({
    id: String(index + 1),
    type,
    by: byOffice.includes(type) ? "" : (technician ?? ""),
    at: momentOn(day, start + offset),
  }))
}

type Row = {
  customer: number
  service: number
  day: number
  start: number
  technician: number | null
  status: JobStatus
  more?: Partial<Pick<StoredJob, "visit" | "urgent" | "notes" | "source">>
}

const today: Row[] = [
  {
    customer: 1,
    service: 1,
    day: 0,
    start: 540,
    technician: 1,
    status: "review",
  },
  {
    customer: 4,
    service: 4,
    day: 0,
    start: 600,
    technician: 2,
    status: "progress",
    more: { visit: "working" },
  },
  {
    customer: 2,
    service: 2,
    day: 0,
    start: 720,
    technician: 1,
    status: "scheduled",
    more: {
      visit: "on-the-way",
      notes: "Gate code 4471. Please call on arrival.",
    },
  },
  {
    customer: 12,
    service: 1,
    day: 0,
    start: 840,
    technician: 3,
    status: "scheduled",
  },
  {
    customer: 3,
    service: 5,
    day: 0,
    start: 960,
    technician: null,
    status: "confirmed",
    more: { urgent: true, source: "ai" },
  },
  {
    customer: 6,
    service: 1,
    day: 1,
    start: 600,
    technician: 3,
    status: "scheduled",
  },
  {
    customer: 9,
    service: 2,
    day: 3,
    start: 600,
    technician: null,
    status: "awaiting",
    more: { source: "widget" },
  },
  {
    customer: 8,
    service: 4,
    day: 4,
    start: 540,
    technician: 2,
    status: "scheduled",
  },
]

const recent: JobStatus[] = [
  "completed",
  "closed",
  "review",
  "closed",
  "closed",
  "completed",
  "closed",
  "cancelled",
]

/** Two visits a day. Older work is paid, apart from a cancelled visit now and then. */
const pastStatus = (index: number): JobStatus =>
  index < 24
    ? (recent[index % recent.length] ?? "closed")
    : index % 11
      ? "closed"
      : "cancelled"

const mix = [0, 3, 1, 4, 0, 3, 1, 0, 3, 2, 1, 0]

const past: Row[] = Array.from({ length: 120 }, (_, index) => {
  const serviceIndex = mix[index % mix.length] ?? 0
  return {
    customer: ((index * 5) % customers.length) + 1,
    service: serviceIndex + 1,
    day: -1 - Math.floor(index / 2),
    start: 540 + (index % 6) * 60,
    technician:
      services[serviceIndex]?.skill === "hvac" ? 2 : index % 2 ? 1 : 3,
    status: pastStatus(index),
    more: { source: index % 3 ? "manual" : "whatsapp" },
  }
})

/** Job 580 is always the first visit of today. */
const firstNumber = 580 - past.length

function createJob(row: Row, index: number): StoredJob {
  const visitService = services[row.service - 1]
  const customer = customers[row.customer - 1]
  if (!visitService || !customer) throw new Error("Sample data is not complete")

  const number = firstNumber + index
  const date = dayFromToday(row.day)
  const visit = row.more?.visit ?? "waiting"
  const worked = finished.includes(row.status)
  const photo = (
    kind: "before" | "after",
    view: "wide" | "close",
    at: number,
  ) => ({
    id: `${kind}-${view}`,
    kind,
    url: `/api/photos/${visitService.skill}/${kind}/${view}`,
    at,
  })

  return {
    id: String(number),
    number: `J-${String(number).padStart(4, "0")}`,
    status: row.status,
    urgent: false,
    date,
    start: row.start,
    duration: visitService.duration,
    price: visitService.price,
    address: customer.address,
    notes: "",
    source: "manual",
    technicianNote: worked
      ? "Replaced the worn parts and tested everything for 10 minutes. No problems found."
      : "",
    checklist: tasks.map((label) => ({ label, done: worked })),
    photos: worked
      ? [
          photo("before", "wide", row.start + 8),
          photo("before", "close", row.start + 9),
          photo("after", "wide", row.start + 55),
          photo("after", "close", row.start + 56),
        ]
      : visit === "working"
        ? [photo("before", "wide", row.start + 6)]
        : [],
    events: pastEvents(
      row.status,
      visit,
      date,
      row.start,
      technicians[(row.technician ?? 0) - 1]?.name,
    ),
    ...row.more,
    visit,
    serviceId: visitService.id,
    customerId: customer.id,
    technicianId: row.technician ? String(row.technician) : null,
  }
}

export type Workspace = ReturnType<typeof createWorkspace>

export function createWorkspace({ name = "", empty = false } = {}) {
  const jobs = empty ? [] : [...past.toReversed(), ...today].map(createJob)

  const workspace = {
    jobs,
    quotes: [] as StoredQuote[],
    invoices: [] as StoredInvoice[],
    chats: empty ? ([] as StoredChat[]) : sampleChats(),
    assistant: sampleAssistant(),
    campaigns: empty ? ([] as StoredCampaign[]) : sampleCampaigns(),
    promoCodes: empty ? ([] as StoredPromoCode[]) : samplePromoCodes(),
    reviews: sampleReviews(empty),
    tickets: empty ? ([] as TicketDetails[]) : sampleTickets(name),
    leads: empty ? ([] as StoredLead[]) : sampleLeads(),
    settings: sampleSettings(name, empty),
    setup: sampleSetup(name, empty),
    services: empty ? [] : structuredClone(services),
    technicians: empty ? [] : structuredClone(technicians),
    customers: empty ? [] : structuredClone(customers),

    /** `except` is a job that moves, so it does not block its own time. */
    calendar: (except?: string): Calendar => ({
      hours: toHours(workspace.settings.hours.hours),
      holidays: workspace.settings.hours.holidays,
      workers: workspace.technicians
        .filter(({ active }) => active)
        .map((person) => ({ ...person, hours: toHours(person.hours) })),
      bookings: jobs.flatMap((job) =>
        job.technicianId && job.id !== except && job.status !== "cancelled"
          ? { ...job, technicianId: job.technicianId, buffer: 15 }
          : [],
      ),
    }),

    /** Today, only times that are still ahead. Never a day in the past. */
    earliest: (date: string) => {
      const now = new Date()
      if (date > dayFromToday(0)) return 0
      if (date < dayFromToday(0)) return Infinity
      return now.getHours() * 60 + now.getMinutes() + 10
    },
  }
  if (!empty) addSampleBilling(workspace)
  return workspace
}
