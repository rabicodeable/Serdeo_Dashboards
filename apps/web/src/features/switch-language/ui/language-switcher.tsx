"use client"

import { useRouter } from "next/navigation"
import { useLocale } from "next-intl"
import { useTransition } from "react"

import { locales, type Locale } from "@serdeo/i18n/locales"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { setLanguage } from "../api/set-language"

/** One button per other language, named in that language. */
export function LanguageSwitcher() {
  const current = useLocale()
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const others = (Object.keys(locales) as Locale[]).filter(
    (locale) => locale !== current,
  )

  return others.map((locale) => (
    <ActionButton
      key={locale}
      variant="ghost"
      lang={locale}
      pending={pending}
      onClick={() =>
        startTransition(async () => {
          await setLanguage(locale)
          router.refresh()
        })
      }
    >
      {locales[locale].name}
    </ActionButton>
  ))
}
