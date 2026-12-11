import { z } from "zod"

/*
 * Field rules shared by every form and the API.
 * They hold no text: the app turns each problem into a message in the user's language.
 */

const filled = z.string().trim().min(1)

export const text = (max = 120) => filled.max(max)

export const note = (max = 500) => z.string().trim().max(max)

export const email = filled.max(254).toLowerCase().pipe(z.email())

/** May stay empty, but what is written must be right. */
export const optionalEmail = z
  .string()
  .trim()
  .max(254)
  .toLowerCase()
  .refine((value) => !value || z.email().safeParse(value).success, {
    params: { message: "email" },
  })

/** International format, for example +15125550121. Spaces, dashes and brackets are removed. */
export const phone = filled
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .refine((value) => /^\+[1-9]\d{7,14}$/.test(value), {
    params: { message: "phone" },
  })

/** Long beats complicated: length, plus a letter and a number. */
export const newPassword = z
  .string()
  .min(1)
  .min(10)
  .max(128)
  .refine((value) => /\p{L}/u.test(value) && /\d/.test(value), {
    params: { message: "password" },
  })

/** The six digits sent by email or shown by an authenticator app. */
export const code = filled.refine((value) => /^\d{6}$/.test(value), {
  params: { message: "code" },
})

/** A calendar day without a time zone, for example 2026-12-31. */
export const isoDate = filled.pipe(z.iso.date())

/** A day, or an empty string while nothing is chosen. */
export const optionalDate = z
  .string()
  .refine((value) => !value || isoDate.safeParse(value).success, {
    params: { message: "date" },
  })

export const id = z.string().min(1).max(64)

/** Whole minor units (cents, fils). Never a fraction. */
export const money = z.number().int()

/** Minutes after midnight, in the time zone of the business. */
export const minutes = z.number().int().min(0).max(1440)

/** A name the business wrote in both languages. */
export const localized = z.object({ en: z.string(), ar: z.string() })

export type Localized = z.infer<typeof localized>
