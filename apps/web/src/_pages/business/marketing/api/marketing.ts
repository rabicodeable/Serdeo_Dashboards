import {
  audienceSize,
  campaignList,
  promoCodeList,
  reviews,
  type Campaign,
} from "@serdeo/contracts/marketing"
import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { z } from "zod"

import { api } from "@/shared/api"
import { listQuery } from "@/shared/list"

export const campaignsQuery = listQuery("campaigns", campaignList)
export const promoCodesQuery = listQuery("promo-codes", promoCodeList)

export const audienceQuery = (search: Pick<Campaign, "audience" | "channel">) =>
  queryOptions({
    queryKey: ["campaigns", "audience", search],
    queryFn: ({ signal }) =>
      api(audienceSize, "/campaigns/audience", { search, signal }),
    placeholderData: keepPreviousData,
  })

export const cancelCampaign = (id: string) =>
  api(z.object({}), `/campaigns/${encodeURIComponent(id)}/cancel`, { body: {} })

export const reviewsQuery = queryOptions({
  queryKey: ["reviews"],
  queryFn: ({ signal }) => api(reviews, "/reviews", { signal }),
})

export const saveReviews = (body: unknown) =>
  api(reviews, "/reviews", { method: "PATCH", body })
