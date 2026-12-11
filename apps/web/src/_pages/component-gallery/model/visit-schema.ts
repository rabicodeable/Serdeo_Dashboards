import { email, isoDate, phone, text } from "@serdeo/contracts/fields"
import { toIsoDate } from "@serdeo/ui/lib/iso-date"
import { z } from "zod"

export const serviceIds = ["leak", "drain", "heater", "cooling"] as const

export const visitSchema = z.object({
  customer: text(80),
  email,
  phone,
  service: z.enum(serviceIds),
  date: isoDate.refine((day) => day >= toIsoDate(new Date()), {
    params: { message: "dateInPast" },
  }),
})
