import { type Locale } from "@serdeo/i18n/locales"
import { type Messages } from "@serdeo/i18n/messages"

// Makes a wrong message key or language a type error
declare module "next-intl" {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- must merge
  interface AppConfig {
    Locale: Locale
    Messages: Messages
  }
}
