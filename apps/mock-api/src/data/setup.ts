import { type skills } from "@serdeo/contracts/service"
import {
  type Setup,
  type ServiceTemplate,
  type trades,
} from "@serdeo/contracts/setup"

import { openWeek } from "./office"

type Trade = (typeof trades)[number]

/* Typical services of each trade, so a new owner starts with a list to edit. */
const list: Record<
  Exclude<Trade, "other">,
  [
    en: string,
    ar: string,
    minutes: number,
    price?: "from" | "hourly" | "quote",
  ][]
> = {
  plumbing: [
    ["Inspection", "فحص", 60],
    ["Leak repair", "إصلاح تسرب", 60],
    ["Drain cleaning", "تنظيف المجاري", 90],
    ["Water heater installation", "تركيب سخان ماء", 240, "from"],
    ["Emergency call-out", "زيارة طارئة", 60, "hourly"],
  ],
  hvac: [
    ["AC maintenance", "صيانة المكيف", 90],
    ["AC repair", "إصلاح المكيف", 120, "from"],
    ["AC installation", "تركيب مكيف", 240, "quote"],
    ["Duct cleaning", "تنظيف مجاري الهواء", 180],
    ["Gas refill", "تعبئة غاز", 60],
  ],
  electrical: [
    ["Fault finding", "تحديد الأعطال", 60, "hourly"],
    ["Socket or switch", "مقبس أو مفتاح", 45],
    ["Light fitting", "تركيب إنارة", 60],
    ["Panel upgrade", "تحديث لوحة الكهرباء", 300, "quote"],
    ["Safety check", "فحص السلامة", 90],
  ],
  cleaning: [
    ["Standard clean", "تنظيف عادي", 120],
    ["Deep clean", "تنظيف عميق", 240],
    ["Office clean", "تنظيف مكاتب", 180, "hourly"],
    ["Carpet cleaning", "تنظيف السجاد", 120],
    ["Move-out clean", "تنظيف عند الانتقال", 300, "from"],
  ],
  pest: [
    ["Inspection", "فحص", 45],
    ["General pest control", "مكافحة حشرات عامة", 90],
    ["Termite treatment", "علاج النمل الأبيض", 180, "quote"],
    ["Rodent control", "مكافحة القوارض", 90],
  ],
  landscaping: [
    ["Lawn mowing", "قص العشب", 60],
    ["Garden clean-up", "تنظيف الحديقة", 180, "hourly"],
    ["Hedge trimming", "تشذيب السياج", 120],
    ["Irrigation repair", "إصلاح الري", 90, "from"],
  ],
  handyman: [
    ["Small repairs", "إصلاحات صغيرة", 60, "hourly"],
    ["Furniture assembly", "تركيب أثاث", 120],
    ["TV mounting", "تركيب تلفاز", 60],
    ["Door or lock repair", "إصلاح باب أو قفل", 60],
  ],
  painting: [
    ["Room painting", "دهان غرفة", 480, "from"],
    ["Exterior painting", "دهان خارجي", 960, "quote"],
    ["Touch-ups", "ترميم الدهان", 120, "hourly"],
  ],
  appliance: [
    ["Washing machine repair", "إصلاح غسالة", 90, "from"],
    ["Fridge repair", "إصلاح ثلاجة", 90, "from"],
    ["Oven repair", "إصلاح فرن", 90, "from"],
    ["Appliance installation", "تركيب جهاز", 60],
  ],
  pool: [
    ["Weekly pool care", "عناية أسبوعية بالمسبح", 60],
    ["Pool cleaning", "تنظيف المسبح", 120],
    ["Pump repair", "إصلاح المضخة", 90, "from"],
  ],
}

export const serviceTemplates: ServiceTemplate[] = Object.entries(list).flatMap(
  ([trade, rows]) =>
    rows.map(([en, ar, duration, priceType], index): ServiceTemplate => ({
      id: `${trade}-${index + 1}`,
      trade: trade as Trade,
      name: { en, ar },
      duration,
      priceType: priceType ?? "fixed",
    })),
)

/** The four kinds of worker the calendar knows. Close enough for each trade. */
export const skillOf = (trade?: Trade): (typeof skills)[number] =>
  trade === "hvac" || trade === "appliance"
    ? "hvac"
    : trade === "electrical"
      ? "electrical"
      : trade && ["cleaning", "pest", "pool", "landscaping"].includes(trade)
        ? "cleaning"
        : "plumbing"

export type StoredSetup = Omit<Setup, "templates" | "currency"> & {
  /** Steps saved at least once. */
  saved: Set<string>
}

/** A sample business is set up. A new one starts at the first step. */
export const sampleSetup = (name: string, empty: boolean): StoredSetup => ({
  next: empty ? "business" : "done",
  business: empty
    ? { name, trades: [], country: "US", city: "" }
    : { name, trades: ["plumbing", "hvac"], country: "US", city: "Austin" },
  services: [],
  hours: openWeek(480, 1080, [1, 2, 3, 4, 5]),
  areas: "",
  saved: new Set(empty ? [] : ["business", "services", "hours", "areas"]),
})
