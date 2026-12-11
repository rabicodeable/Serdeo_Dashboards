import { locales, type Locale } from "../locales"

/** Formats whole minor units (cents, fils). 12900 USD is $129.00, 12900 KWD is 12.900. */
export function formatMoney(minor: number, currency: string, locale: Locale) {
  if (!Number.isSafeInteger(minor)) {
    throw new RangeError("Money must be a whole number of minor units")
  }
  const format = new Intl.NumberFormat(locales[locale].intl, {
    style: "currency",
    currency,
  })
  const decimals = format.resolvedOptions().maximumFractionDigits ?? 2
  return format.format(minor / 10 ** decimals)
}
