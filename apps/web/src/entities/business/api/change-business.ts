import { businessDetails, type BusinessForm } from "@serdeo/contracts/platform"
import { z } from "zod"

import { api } from "@/shared/api"

type Change = "suspend" | "reactivate" | "notes" | BusinessForm

export const changeBusiness = (id: string, change: Change, body: unknown) =>
  api(businessDetails, `/businesses/${encodeURIComponent(id)}/${change}`, {
    body,
  })

/** From now on this person sees the pages of the owner, without changing anything. */
export const viewAsOwner = (id: string, body: unknown) =>
  api(z.object({}), `/businesses/${encodeURIComponent(id)}/view-as`, { body })
