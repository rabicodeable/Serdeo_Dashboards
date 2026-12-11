import {
  campaignSorts,
  campaignViews,
  promoSorts,
  promoViews,
} from "@serdeo/contracts/marketing"
import { createLoader } from "nuqs/server"

import { listParams } from "@/shared/list/index.server"

export const campaignParams = listParams(campaignViews, campaignSorts, {
  sort: "date",
  desc: true,
})

export const promoParams = listParams(promoViews, promoSorts, {
  sort: "until",
  desc: false,
})

export const loadCampaignParams = createLoader(campaignParams)
export const loadPromoParams = createLoader(promoParams)
