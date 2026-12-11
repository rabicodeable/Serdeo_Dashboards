import { type Metadata } from "next"
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google"
import { NextIntlClientProvider } from "next-intl"
import { getLocale, getTranslations } from "next-intl/server"
import { type ReactNode } from "react"

import { locales } from "@serdeo/i18n/locales"
import { AppProviders } from "./app-providers"

const latin = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-latin",
  // The automatic fallback has Arabic letters and would win over the Arabic font
  adjustFontFallback: false,
})

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-arabic",
})

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common")
  const name = t("appName")

  return {
    title: { default: name, template: `%s | ${name}` },
    robots: { index: false, follow: false },
  }
}

export async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale()

  return (
    <html
      lang={locale}
      dir={locales[locale].dir}
      className={`${latin.variable} ${arabic.variable} font-sans`}
    >
      <body>
        <NextIntlClientProvider>
          <AppProviders>{children}</AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
