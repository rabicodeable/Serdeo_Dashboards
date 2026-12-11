import { z } from "zod"

import { id, isoDate, money, note, optionalEmail, phone, text } from "./fields"
import { job } from "./job"
import { listOf } from "./list"
import { sources } from "./source"

export const customerViews = ["all", "new", "owing"] as const
export const customerSorts = ["name", "created", "jobs", "paid"] as const

export const customer = z.object({
  id,
  name: z.string(),
  phone: z.string(),
  email: z.string(),
  address: z.string(),
  notes: z.string(),
  source: z.enum(sources),
  /** Agreed to get marketing messages. */
  marketing: z.boolean(),
  created: isoDate,
  currency: z.string(),
  jobs: z.number().int(),
  paid: money,
  owed: money,
})

export const customerDetails = customer.extend({
  /** Newest first. */
  history: z.array(job),
})

export const customerList = listOf(customer)

export const customerInput = z.object({
  name: text(80),
  phone,
  email: optionalEmail,
  address: text(200),
  notes: note(),
  marketing: z.boolean(),
})

export type Customer = z.infer<typeof customer>
export type CustomerDetails = z.infer<typeof customerDetails>

/** The columns an import can fill. Name and phone are needed. */
export const importFields = ["name", "phone", "email", "address"] as const

/** One row as it is in the file. The API checks and cleans it. */
export const importRow = z.object({
  name: z.string().max(200),
  phone: z.string().max(40),
  email: z.string().max(254),
  address: z.string().max(300),
})

export const importRows = z.array(importRow).min(1).max(5000)

export const importProblems = ["name", "phone", "email", "repeated"] as const

export const importCheck = z.array(
  z.object({
    /** The place of the row among those sent, from 1. */
    line: z.number().int(),
    name: z.string(),
    phone: z.string(),
    email: z.string(),
    result: z.enum(["new", "exists", "error"]),
    problem: z.enum(importProblems).optional(),
  }),
)

export const importInput = z.object({
  rows: importRows,
  /** What to do with a customer who has the same phone number. */
  existing: z.enum(["skip", "update"]),
})

export const importResult = z.object({
  added: z.number().int(),
  updated: z.number().int(),
  skipped: z.number().int(),
})

export type ImportCheck = z.infer<typeof importCheck>
export type ImportRow = z.infer<typeof importRow>
