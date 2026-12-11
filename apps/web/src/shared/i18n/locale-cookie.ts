import "server-only"

import { cookies } from "next/headers"

import { defaultLocale, isLocale, type Locale } from "@serdeo/i18n/locales"

const name = "locale"
const oneYear = 60 * 60 * 24 * 365

export async function readLocale(): Promise<Locale> {
  const value = (await cookies()).get(name)?.value
  return isLocale(value) ? value : defaultLocale
}

export async function writeLocale(locale: Locale) {
  const store = await cookies()
  store.set(name, locale, {
    httpOnly: true,
    maxAge: oneYear,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })
}
