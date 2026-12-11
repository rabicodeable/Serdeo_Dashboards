import { getRequestConfig } from "next-intl/server"

import { loadMessages } from "@serdeo/i18n/messages"
import { readLocale } from "./locale-cookie"

export default getRequestConfig(async () => {
  const locale = await readLocale()
  return { locale, messages: await loadMessages(locale), timeZone: "UTC" }
})
