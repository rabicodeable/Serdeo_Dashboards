import { convertedLead, leadList } from "@serdeo/contracts/lead"

import { api } from "@/shared/api"
import { listQuery } from "@/shared/list"

export const leadsQuery = listQuery("leads", leadList)

/** Makes a customer, or finds the one with the same phone number. */
export const convertLead = (id: string) =>
  api(convertedLead, `/leads/${encodeURIComponent(id)}/convert`, { body: {} })
