import { businessDetails } from "@serdeo/contracts/platform"

import { api } from "@/shared/api"

export const changeBusiness = (
  id: string,
  action: "suspend" | "reactivate",
  reason: string,
) =>
  api(businessDetails, `/businesses/${encodeURIComponent(id)}/${action}`, {
    body: { reason },
  })
