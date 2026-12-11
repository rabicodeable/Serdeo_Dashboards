"use client"

import { useLocale, useTranslations } from "next-intl"
import { type ReactNode } from "react"
import { ar, enUS } from "react-day-picker/locale"

import { formatDate } from "@serdeo/i18n/format"
import { locales } from "@serdeo/i18n/locales"
import { UiProvider } from "@serdeo/ui/patterns/ui-provider"

const calendarLocales = { en: enUS, ar }

export function AppProviders({ children }: { children: ReactNode }) {
  const locale = useLocale()
  const t = useTranslations("common")

  return (
    <UiProvider
      dir={locales[locale].dir}
      calendarLocale={calendarLocales[locale]}
      formatDate={(date) => formatDate(date, locale)}
      labels={{
        loading: t("loading"),
        optional: t("optional"),
        chooseOption: t("chooseOption"),
        chooseDate: t("chooseDate"),
      }}
    >
      {children}
    </UiProvider>
  )
}
