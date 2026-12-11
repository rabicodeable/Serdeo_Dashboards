import { z } from "zod"

import { id, isoDate, minutes, optionalEmail, phone, text } from "./fields"
import { listOf } from "./list"
import { skills } from "./service"

/** Seven days, Sunday first. */
export const weekHours = z
  .array(z.object({ open: z.boolean(), from: minutes, to: minutes }))
  .length(7)
  .refine((days) => days.every(({ open, from, to }) => !open || to > from), {
    params: { message: "hours" },
  })

export const memberViews = ["active", "inactive"] as const
export const memberSorts = ["name", "upcoming"] as const

export const member = z.object({
  id,
  name: z.string(),
  phone: z.string(),
  email: z.string(),
  skills: z.array(z.enum(skills)),
  hours: weekHours,
  daysOff: z.array(isoDate),
  active: z.boolean(),
  /** Jobs from today on. */
  upcoming: z.number().int(),
})

export const memberList = listOf(member)

export const memberInput = z.object({
  name: text(80),
  phone,
  email: optionalEmail,
  skills: z.array(z.enum(skills)).refine((chosen) => chosen.length > 0, {
    params: { message: "chooseOne" },
  }),
  hours: weekHours,
  daysOff: z.array(isoDate).max(60),
})

export type Member = z.infer<typeof member>
export type WeekHours = z.infer<typeof weekHours>
