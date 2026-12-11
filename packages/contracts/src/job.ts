import { z } from "zod"

import { sources } from "./source"
import { id, isoDate, localized, minutes, money, note, text } from "./fields"
import { listOf } from "./list"

export const jobStatuses = [
  "awaiting",
  "confirmed",
  "scheduled",
  "progress",
  "review",
  "completed",
  "closed",
  "hold",
  "cancelled",
] as const

export const jobStatus = z.enum(jobStatuses)

export const jobViews = ["all", "check", "open", "unpaid"] as const

export const jobSorts = ["number", "customer", "date", "amount"] as const

const person = z.object({ id, name: z.string() })

export const job = z.object({
  id,
  number: z.string(),
  status: jobStatus,
  urgent: z.boolean(),
  service: z.object({ id, name: localized }),
  customer: person,
  technician: person.nullable(),
  date: isoDate,
  start: minutes,
  duration: minutes,
  price: money,
  currency: z.string(),
})

export const jobEvents = [
  "created",
  "assigned",
  "on-the-way",
  "arrived",
  "working",
  "work-done",
  "sent-back",
  "link-sent",
  "reminder-sent",
  "paid",
  "cancelled",
  "moved",
] as const

export const jobDetails = job.extend({
  stage: z.enum([
    "booked",
    "on-the-way",
    "working",
    "check",
    "link-sent",
    "paid",
  ]),
  customer: person.extend({ phone: z.string() }),
  address: z.string(),
  notes: z.string(),
  source: z.enum(sources),
  technicianNote: z.string(),
  checklist: z.array(z.object({ label: localized, done: z.boolean() })),
  photos: z.array(
    z.object({
      id,
      kind: z.enum(["before", "after"]),
      url: z.string(),
      at: minutes,
    }),
  ),
  /** Made when the work is approved. */
  invoice: z.object({ id, number: z.string() }).nullable(),
  tax: money,
  total: money,
  events: z.array(
    z.object({
      id,
      type: z.enum(jobEvents),
      by: z.string(),
      at: z.iso.datetime(),
      reason: z.string().optional(),
    }),
  ),
})

export const jobList = listOf(job)

export const reasonInput = z.object({ reason: text(500) })

/** Where and when. Every form that books or moves a visit sends this. */
const visitTime = {
  date: isoDate,
  /** "540" from the time list. The API turns it into minutes. */
  start: z.string().min(1).pipe(z.coerce.number<string>().pipe(minutes)),
  technicianId: z.string(),
}

export const newJobInput = z.object({
  customerId: id,
  serviceId: id,
  ...visitTime,
  notes: note(),
})

export const moveJobInput = z.object(visitTime)

/** Free start times, and who is free at each one. */
export const slots = z.array(
  z.object({ start: minutes, technicianIds: z.array(id) }),
)

export type Job = z.infer<typeof job>
export type JobDetails = z.infer<typeof jobDetails>
export type JobStatus = z.infer<typeof jobStatus>
