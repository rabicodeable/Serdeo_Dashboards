import { z } from "zod"

import { email, id, text } from "./fields"
import { listOf } from "./list"

/** The Serdeo team, its rules, and the record of what it did. */

export const staffMember = z.object({
  id,
  name: z.string(),
  email: z.string(),
  twoStep: z.boolean(),
  active: z.boolean(),
  lastSeen: z.iso.datetime().nullable(),
})

export const staff = z.array(staffMember)
export const staffInput = z.object({ name: text(80), email })

export const platformRules = z.object({
  /** A failed payment closes the account after this many days. */
  graceDays: z.number().int().min(1).max(60),
  /** Owners get a message when this much of a limit is used, in percent. */
  warnPercent: z.number().int().min(50).max(100),
  /** Use is unusual from this many times the average. */
  spikeTimes: z.number().int().min(2).max(20),
  /** "View as owner" closes by itself. */
  viewMinutes: z.number().int().min(5).max(60),
  /** Bought credits can be used for this long. */
  creditMonths: z.number().int().min(1).max(36),
})

export const auditTypes = [
  "suspended",
  "reactivated",
  "plan-changed",
  "trial-extended",
  "credits-granted",
  "viewed",
  "price-changed",
  "limits-changed",
  "coupon-saved",
  "staff-added",
  "staff-changed",
  "two-step-reset",
  "rules-changed",
] as const
export const auditSorts = ["at"] as const

export const auditEntry = z.object({
  id,
  type: z.enum(auditTypes),
  by: z.string(),
  at: z.iso.datetime(),
  /** The business, person, country or code it was about. */
  subject: z.string(),
  reason: z.string(),
})

export const auditList = listOf(auditEntry)

export type StaffMember = z.infer<typeof staffMember>
export type PlatformRules = z.infer<typeof platformRules>
export type AuditEntry = z.infer<typeof auditEntry>
