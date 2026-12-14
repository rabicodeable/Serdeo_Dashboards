import { features } from "@serdeo/access/features"
import { permissions } from "@serdeo/access/permissions"
import { z } from "zod"

import { code, email, id, newPassword, text } from "./fields"
import { marketIds } from "./setup"

export const signInInput = z.object({ email, password: z.string().min(1) })

export const signUpInput = z.object({
  name: text(80),
  business: text(80),
  email,
  password: newPassword,
})

export const verifyInput = z.object({ code })

export const forgotPasswordInput = z.object({ email })

export const resetPasswordInput = z.object({ code, password: newPassword })

/** Either signed in, or one more step: a code by email or from an authenticator app. */
export const signInResult = z.object({
  next: z.enum(["done", "email-code", "app-code"]),
})

export const session = z.object({
  user: z.object({ id, name: z.string(), email: z.string() }),
  permissions: z.array(z.enum(permissions)),
  /** What the plan of the business includes. */
  features: z.array(z.enum(features)),
  /** Set while Serdeo staff look at a business. Nothing can be changed then. */
  viewing: z.object({ until: z.iso.datetime() }).nullable(),
  /** Of the business, so everyone in the office sees the same times. */
  timeZone: z.string(),
  /** Empty for Serdeo staff. */
  business: z
    .object({
      id,
      name: z.string(),
      currency: z.string().length(3),
      /** Sets units such as miles or kilometres. */
      country: z.enum(marketIds),
      readOnly: z.boolean(),
    })
    .nullable(),
})

export type Session = z.infer<typeof session>
export type SignInResult = z.infer<typeof signInResult>
