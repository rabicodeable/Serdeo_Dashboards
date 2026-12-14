"use client"

import { useLocale, useMessages, useTranslations } from "next-intl"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import { type ReactNode } from "react"
import { ar, enUS } from "react-day-picker/locale"

import { formatDate } from "@serdeo/i18n/format"
import { locales } from "@serdeo/i18n/locales"
import { UiProvider } from "@serdeo/ui/patterns/ui-provider"
import { QueryProvider } from "@/shared/api"
import { ThemeProvider, type Theme } from "@/shared/theme"

const calendarLocales = { en: enUS, ar }

export function AppProviders({
  theme,
  children,
}: {
  theme: Theme
  children: ReactNode
}) {
  const locale = useLocale()
  const { common } = useMessages()
  const t = useTranslations("common.ui")

  return (
    <ThemeProvider initial={theme}>
      <QueryProvider>
        <NuqsAdapter>
          <UiProvider
            dir={locales[locale].dir}
            calendarLocale={calendarLocales[locale]}
            formatDate={(date) => formatDate(date, locale)}
            labels={{
              ...common.ui,
              range: (from, to, total) => t("range", { from, to, total }),
            }}
          >
            {children}
          </UiProvider>
        </NuqsAdapter>
      </QueryProvider>
    </ThemeProvider>
  )
}
