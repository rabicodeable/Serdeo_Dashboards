import { type Locale } from "../locales"
import type en from "./en"

/** English is the source. Other languages must have the same keys. */
export type Messages = typeof en

const loaders: Record<Locale, () => Promise<{ default: Messages }>> = {
  en: () => import("./en"),
  ar: () => import("./ar"),
}

export const loadMessages = async (locale: Locale): Promise<Messages> =>
  (await loaders[locale]()).default
