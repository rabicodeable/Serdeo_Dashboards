import {
  type Campaign,
  type PromoCode,
  type Reviews,
} from "@serdeo/contracts/marketing"

import { dayFromToday } from "./dates"
import { type Workspace } from "./workspace"

/* Marketing: campaigns, promo codes and review requests. Invented figures. */

export type StoredCampaign = Omit<Campaign, "currency">
export type StoredPromoCode = Omit<PromoCode, "currency">

export const sampleCampaigns = (): StoredCampaign[] => [
  {
    id: "1",
    name: "New year AC plan",
    channel: "email",
    audience: "all",
    status: "scheduled",
    date: dayFromToday(12),
    message: {
      en: "Start the year with a yearly AC plan.",
      ar: "ابدأ العام بخطة صيانة سنوية للمكيف.",
    },
    promoCode: "",
    results: null,
  },
  {
    id: "2",
    name: "Drain care reminder",
    channel: "whatsapp",
    audience: "quiet",
    status: "sent",
    date: dayFromToday(-6),
    message: {
      en: "It has been a while. Would you like to book a drain check?",
      ar: "مر وقت طويل. هل تود حجز فحص للمجاري؟",
    },
    promoCode: "",
    results: { sent: 64, opened: 51, bookings: 6, income: 113_400, left: 1 },
  },
  {
    id: "3",
    name: "Winter heating check",
    channel: "email",
    audience: "hvac",
    status: "sent",
    date: dayFromToday(-16),
    message: {
      en: "Book a heating check before the cold arrives. Use WARM15 for 15% off.",
      ar: "احجز فحص التدفئة قبل البرد. استخدم WARM15 لخصم 15%.",
    },
    promoCode: "WARM15",
    results: { sent: 212, opened: 121, bookings: 11, income: 141_900, left: 2 },
  },
]

export const samplePromoCodes = (): StoredPromoCode[] => [
  {
    id: "1",
    code: "WARM15",
    type: "percent",
    value: 1500,
    from: dayFromToday(-20),
    until: dayFromToday(20),
    maxUses: 100,
    uses: 11,
    active: true,
  },
  {
    id: "2",
    code: "WELCOME20",
    type: "amount",
    value: 2000,
    from: dayFromToday(-200),
    until: dayFromToday(160),
    maxUses: 0,
    uses: 27,
    active: true,
  },
  {
    id: "3",
    code: "SUMMER10",
    type: "percent",
    value: 1000,
    from: dayFromToday(-180),
    until: dayFromToday(-90),
    maxUses: 50,
    uses: 50,
    active: true,
  },
]

export const sampleReviews = (empty: boolean): Reviews => ({
  form: {
    on: !empty,
    hours: 24,
    link: empty ? "" : "https://g.page/r/blueflow-example/review",
  },
  sent: empty ? 0 : 38,
  opened: empty ? 0 : 17,
})

/** Who a campaign reaches. People who did not agree to marketing are never in it. */
export function audienceOf(
  { customers, jobs, services }: Workspace,
  audience: Campaign["audience"],
  channel: Campaign["channel"],
) {
  const skillOf = new Map(services.map(({ id, skill }) => [id, skill]))
  const wanted = customers.filter((customer) => {
    const visits = jobs.filter(({ customerId }) => customerId === customer.id)
    if (audience === "all") return true
    if (audience === "quiet") {
      return visits.every(({ date }) => date < dayFromToday(-90))
    }
    return visits.some(({ serviceId }) => skillOf.get(serviceId) === audience)
  })
  const reached = wanted.filter(
    ({ marketing, email, phone }) =>
      marketing && (channel === "email" ? email : phone),
  )
  return { reached: reached.length, leftOut: wanted.length - reached.length }
}
