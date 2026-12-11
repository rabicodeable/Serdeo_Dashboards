"use server"

import { isLocale } from "@serdeo/i18n/locales"
import { writeLocale } from "@/shared/i18n/index.server"

/** Saved in this app only, so it does not go through the API. */
export async function setLanguage(locale: string) {
  if (isLocale(locale)) await writeLocale(locale)
}
