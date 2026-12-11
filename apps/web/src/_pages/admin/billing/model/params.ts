import { couponSorts, couponViews } from "@serdeo/contracts/pricing"
import { createLoader } from "nuqs/server"

import { listParams } from "@/shared/list/index.server"

export const couponParams = listParams(couponViews, couponSorts, {
  sort: "until",
  desc: false,
})

export const loadCouponParams = createLoader(couponParams)
