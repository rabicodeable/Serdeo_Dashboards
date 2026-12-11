import {
  jobDetails,
  type moveJobInput,
  type newJobInput,
} from "@serdeo/contracts/job"
import { type z } from "zod"

import { api } from "@/shared/api"

export type JobAction = "approve" | "send-back" | "remind" | "cancel"

export const changeJob = (id: string, action: JobAction, reason?: string) =>
  api(jobDetails, `/jobs/${encodeURIComponent(id)}/${action}`, {
    body: { reason },
  })

export const createJob = (input: z.output<typeof newJobInput>) =>
  api(jobDetails, "/jobs", { body: { ...input, start: String(input.start) } })

export const moveJob = (id: string, input: z.output<typeof moveJobInput>) =>
  api(jobDetails, `/jobs/${encodeURIComponent(id)}/move`, {
    body: { ...input, start: String(input.start) },
  })
