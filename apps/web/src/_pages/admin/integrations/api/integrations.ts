import { integrations } from "@serdeo/contracts/operations"
import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"

import { api } from "@/shared/api"

export const integrationsQuery = queryOptions({
  queryKey: ["platform/integrations"],
  queryFn: ({ signal }) =>
    api(integrations, "/platform/integrations", { signal }),
})

export const retryMessage = (id: string) =>
  api(z.object({}), `/platform/integrations/${encodeURIComponent(id)}/retry`, {
    body: {},
  })
