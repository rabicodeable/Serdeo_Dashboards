import { locales, type Locale } from "../locales"

/**
 * In Arabic text, "US$ 5" would turn into "$US 5". The two invisible marks keep it in order.
 * Amounts with an Arabic currency name already read correctly.
 */
const keepOrder = (text: string) =>
  text.includes("\u200f") && /[A-Z$£€]/.test(text)
    ? `\u2066${text.replaceAll("\u200f", "").trim()}\u2069`
    : text

/** Two for most currencies, three for KWD, BHD and OMR. */
export const currencyDecimals = (currency: string) =>
  new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).resolvedOptions().maximumFractionDigits ?? 2

/**
 * Formats whole minor units (cents, fils). 12900 USD is $129.00, 12900 KWD is 12.900.
 * `short` is for charts and big totals: $12.9K.
 */
export function formatMoney(
  minor: number,
  currency: string,
  locale: Locale,
  { short = false } = {},
) {
  if (!Number.isSafeInteger(minor) && !short) {
    throw new RangeError("Money must be a whole number of minor units")
  }
  const { intl } = locales[locale]
  const full = new Intl.NumberFormat(intl, { style: "currency", currency })
  const decimals = currencyDecimals(currency)
  const format = short
    ? new Intl.NumberFormat(intl, {
        style: "currency",
        currency,
        notation: "compact",
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      })
    : full
  return keepOrder(format.format(minor / 10 ** decimals))
}
