import {
  auditList,
  platformRules,
  staff,
  type PlatformRules,
} from "@serdeo/contracts/staff"
import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"

import { api } from "@/shared/api"
import { listQuery } from "@/shared/list"

export const auditQuery = listQuery("platform/audit", auditList)

export const rulesQuery = queryOptions({
  queryKey: ["platform/rules"],
  queryFn: ({ signal }) => api(platformRules, "/platform/rules", { signal }),
})

export const saveRules = (body: PlatformRules) =>
  api(platformRules, "/platform/rules", { method: "PATCH", body })

export const staffQuery = queryOptions({
  queryKey: ["platform/staff"],
  queryFn: ({ signal }) => api(staff, "/platform/staff", { signal }),
})

export const resetTwoStep = (id: string) =>
  api(z.object({}), `/platform/staff/${encodeURIComponent(id)}/reset`, {
    body: {},
  })
