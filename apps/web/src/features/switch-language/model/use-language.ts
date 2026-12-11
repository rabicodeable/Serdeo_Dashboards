"use client"

import { useRouter } from "next/navigation"
import { useLocale } from "next-intl"
import { useTransition } from "react"

import { locales, type Locale } from "@serdeo/i18n/locales"
import { setLanguage } from "../api/set-language"

/** The other languages, each named in its own language. */
export function useLanguage() {
  const current = useLocale()
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return {
    pending,
    others: (Object.keys(locales) as Locale[])
      .filter((locale) => locale !== current)
      .map((locale) => ({ locale, name: locales[locale].name })),
    change: (locale: Locale) =>
      startTransition(async () => {
        await setLanguage(locale)
        router.refresh()
      }),
  }
}
