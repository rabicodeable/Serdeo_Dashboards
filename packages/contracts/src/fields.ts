import { z } from "zod"

/*
 * Field rules shared by every form and, later, the API.
 * They hold no text: the app turns each problem into a message in the user's language.
 */

const filled = z.string().trim().min(1)

export const text = (max = 120) => filled.max(max)

export const email = filled.max(254).toLowerCase().pipe(z.email())

/** International format, for example +15125550121. Spaces, dashes and brackets are removed. */
export const phone = filled
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .refine((value) => /^\+[1-9]\d{7,14}$/.test(value), {
    params: { message: "phone" },
  })

/** A calendar day without a time zone, for example 2026-12-31. */
export const isoDate = filled.pipe(z.iso.date())
