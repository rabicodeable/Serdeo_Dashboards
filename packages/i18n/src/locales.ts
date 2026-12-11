/** Adding a language: one entry here and one folder in messages/. */
export const locales = {
  en: { name: "English", dir: "ltr", intl: "en-US" },
  // Western digits, as used for money and phone numbers in the product
  ar: { name: "العربية", dir: "rtl", intl: "ar-u-nu-latn" },
} as const

export type Locale = keyof typeof locales

export const defaultLocale: Locale = "en"

export const isLocale = (value: unknown): value is Locale =>
  typeof value === "string" && Object.hasOwn(locales, value)
