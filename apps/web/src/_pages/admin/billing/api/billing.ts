import {
  countryPrice,
  countryPrices,
  couponList,
  planLimits,
  planLimitsList,
  type PlanLimits,
} from "@serdeo/contracts/pricing"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"
import { listQuery } from "@/shared/list"

export const couponsQuery = listQuery("platform/coupons", couponList)

export const pricesQuery = queryOptions({
  queryKey: ["platform/prices"],
  queryFn: ({ signal }) => api(countryPrices, "/platform/prices", { signal }),
})

const priceOf = (country: string) =>
  `/platform/prices/${encodeURIComponent(country)}`

export const savePrices = (country: string, body: unknown) =>
  api(countryPrice, priceOf(country), { method: "PATCH", body })

export const retryPrices = (country: string) =>
  api(countryPrice, `${priceOf(country)}/retry`, { body: {} })

export const plansQuery = queryOptions({
  queryKey: ["platform/plans"],
  queryFn: ({ signal }) => api(planLimitsList, "/platform/plans", { signal }),
})

export const savePlan = (id: PlanLimits["id"], body: unknown) =>
  api(planLimits, `/platform/plans/${id}`, { method: "PATCH", body })
