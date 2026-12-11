import { type Localized } from "@serdeo/contracts/fields"
import {
  type Business,
  type BusinessDetails,
  type BusinessStatus,
} from "@serdeo/contracts/platform"

import { dayFromToday, momentOn } from "./dates"
import { createRandom } from "./random"

/* Sample data of the whole platform. All businesses, people and figures are invented. */

type Country = {
  currency: string
  cities: string[]
  phone: string
  /** Starter, Business and Pro, in minor units. */
  prices: [number, number, number]
  /** US cents for one minor unit. */
  usd: number
  arabic?: boolean
}

export const countries: Record<string, Country> = {
  US: {
    currency: "USD",
    cities: ["Austin", "Denver", "Tampa", "Phoenix"],
    phone: "+1",
    prices: [3900, 8900, 16_900],
    usd: 1,
  },
  CA: {
    currency: "CAD",
    cities: ["Calgary", "Ottawa", "Halifax"],
    phone: "+1",
    prices: [4900, 11_900, 22_900],
    usd: 0.73,
  },
  GB: {
    currency: "GBP",
    cities: ["Leeds", "Bristol", "Glasgow"],
    phone: "+44",
    prices: [2900, 6900, 12_900],
    usd: 1.27,
  },
  AU: {
    currency: "AUD",
    cities: ["Perth", "Brisbane"],
    phone: "+61",
    prices: [5900, 12_900, 24_900],
    usd: 0.65,
  },
  SA: {
    currency: "SAR",
    cities: ["Riyadh", "Jeddah", "Dammam"],
    phone: "+966",
    prices: [14_900, 33_900, 64_900],
    usd: 0.2667,
    arabic: true,
  },
  AE: {
    currency: "AED",
    cities: ["Dubai", "Abu Dhabi", "Sharjah"],
    phone: "+971",
    prices: [14_500, 32_900, 62_900],
    usd: 0.2723,
    arabic: true,
  },
  KW: {
    currency: "KWD",
    cities: ["Kuwait City"],
    phone: "+965",
    prices: [12_000, 27_500, 52_000],
    usd: 0.325,
    arabic: true,
  },
}

const planIds = ["starter", "business", "pro"] as const
export const assistantLimits = { starter: 0, business: 300, pro: 2000 }

const trades = [
  ["Plumbing", "للسباكة"],
  ["Cooling", "للتكييف"],
  ["Cleaning", "للتنظيف"],
  ["Electric", "للكهرباء"],
  ["Gardens", "للحدائق"],
] as const
const english = [
  "Cedar Ridge",
  "North Point",
  "River Gate",
  "Summit Line",
  "Maple Park",
  "Harbor Way",
  "Bright Hill",
  "Stone Field",
]
const arabic = [
  ["Al Noor", "النور"],
  ["Al Waha", "الواحة"],
  ["Al Qimma", "القمة"],
  ["Al Safa", "الصفا"],
  ["Al Rawda", "الروضة"],
] as const
const people = [
  "Adam Mercer",
  "Laura Boyd",
  "Chris Frost",
  "Nina Lang",
  "Paul Wells",
  "Tara Grant",
]
const gulfPeople = [
  "Khalid Al Harbi",
  "Huda Al Salem",
  "Faisal Al Kaabi",
  "Mona Al Ali",
]

/** How many of each ten businesses have each status. */
const statuses: BusinessStatus[] = [
  "active",
  "active",
  "trial",
  "active",
  "active",
  "past-due",
  "active",
  "active",
  "ended",
  "active",
  "active",
  "trial",
  "active",
  "suspended",
  "active",
  "active",
  "cancelled",
]

export type StoredBusiness = BusinessDetails

export const isPaying = ({ status }: Business) =>
  status === "active" || status === "past-due"

/** The price follows the plan and the country. */
export function priceOf(country: string, plan: (typeof planIds)[number]) {
  const { prices, usd } = countries[country] as Country
  const price = prices[planIds.indexOf(plan)] ?? 0
  return { price, monthly: Math.round(price * usd) }
}

function createBusiness(
  index: number,
  random: ReturnType<typeof createRandom>,
): StoredBusiness {
  const country = random.pick([
    "US",
    "US",
    "US",
    "CA",
    "GB",
    "GB",
    "AU",
    "SA",
    "SA",
    "AE",
    "AE",
    "KW",
  ])
  const {
    currency,
    cities,
    phone,
    prices,
    usd,
    arabic: isGulf,
  } = countries[country] as Country
  const [trade, tradeArabic] = random.pick(trades)
  const [gulf, gulfArabic] = random.pick(arabic)
  const name: Localized = isGulf
    ? { en: `${gulf} ${trade}`, ar: `${gulfArabic} ${tradeArabic}` }
    : { en: `${random.pick(english)} ${trade}`, ar: "" }
  const owner = random.pick(isGulf ? gulfPeople : people)
  const status = statuses[index % statuses.length] ?? "active"
  const planIndex = status === "trial" ? 2 : random.below(3)
  const plan = planIds[planIndex] ?? "starter"
  const price = prices[planIndex] ?? 0
  const age =
    status === "trial"
      ? random.below(14)
      : status === "ended"
        ? 15 + random.below(20)
        : 30 + random.below(600)
  const joined = dayFromToday(-age)
  const paying = status === "active" || status === "past-due"
  const limit = assistantLimits[plan]

  return {
    id: String(1000 + index),
    name,
    owner,
    email: `${owner.toLowerCase().replace(/[^a-z]+/g, ".")}@mail.example`,
    phone: `${phone} 555 ${1000 + index}`,
    country,
    city: random.pick(cities),
    plan,
    status,
    joined,
    trialEnds: status === "trial" ? dayFromToday(14 - age) : null,
    price,
    currency,
    monthly: paying ? Math.round(price * usd) : 0,
    whatsapp:
      plan === "starter" ? "none" : index % 9 === 0 ? "error" : "connected",
    assistant: { used: limit && random.below(limit), limit },
    jobs: random.below(900),
    customers: random.below(400),
    notes: [],
    events: [
      { id: "1", type: "joined", by: owner, at: momentOn(joined, 600) },
      ...(paying
        ? [
            {
              id: "2",
              type: "subscribed" as const,
              by: owner,
              at: momentOn(dayFromToday(14 - age), 660),
            },
          ]
        : []),
      ...(status === "suspended"
        ? [
            {
              id: "3",
              type: "suspended" as const,
              by: "Alex Morgan",
              at: momentOn(dayFromToday(-3), 700),
              reason: "No payment for 30 days",
            },
          ]
        : []),
    ],
  }
}

export type Platform = ReturnType<typeof createPlatform>

export function createPlatform() {
  const random = createRandom(11)
  const businesses = Array.from({ length: 136 }, (_, index) =>
    createBusiness(index, random),
  )

  return {
    businesses,

    overview() {
      const paying = businesses.filter(isPaying)
      const sum = (rows: Business[]) =>
        rows.reduce((total, row) => total + row.monthly, 0)
      const now = new Date()
      const trials = businesses.filter(({ status }) => status === "trial")
      const pastDue = businesses.filter(({ status }) => status === "past-due")

      return {
        // Counted from the join dates, so the chart and the list always agree
        monthly: Array.from({ length: 12 }, (_, index) => {
          const month = new Date(
            Date.UTC(now.getFullYear(), now.getMonth() - 11 + index, 1),
          )
            .toISOString()
            .slice(0, 7)
          return {
            month: `${month}-01`,
            amount: sum(
              paying.filter(({ joined }) => joined.slice(0, 7) <= month),
            ),
          }
        }),
        paying: paying.length,
        payingBefore: paying.filter(({ joined }) => joined < dayFromToday(-44))
          .length,
        trials: trials.length,
        trialsEndingSoon: trials.filter(
          ({ trialEnds }) => trialEnds && trialEnds <= dayFromToday(3),
        ).length,
        pastDue: { count: pastDue.length, amount: sum(pastDue) },
        plans: planIds.map((plan) => {
          const rows = paying.filter((row) => row.plan === plan)
          return { plan, count: rows.length, amount: sum(rows) }
        }),
        newest: businesses
          .toSorted((a, b) => b.joined.localeCompare(a.joined))
          .slice(0, 5),
      }
    },
  }
}
