import { z } from "zod"

import { id, localized, minutes, money } from "./fields"

export const service = z.object({
  id,
  name: localized,
  duration: minutes,
  price: money,
  currency: z.string(),
})

export const technician = z.object({ id, name: z.string() })

export const customerOption = z.object({
  id,
  name: z.string(),
  phone: z.string(),
  address: z.string(),
})

export type Service = z.infer<typeof service>
export type Technician = z.infer<typeof technician>
export type CustomerOption = z.infer<typeof customerOption>
