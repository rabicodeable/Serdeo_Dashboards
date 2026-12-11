import { locales, type Locale } from "../locales"

export const formatNumber = (value: number, locale: Locale) =>
  new Intl.NumberFormat(locales[locale].intl).format(value)

/** 0.125 is +13%. The sign is always shown. */
export const formatChange = (ratio: number, locale: Locale) =>
  new Intl.NumberFormat(locales[locale].intl, {
    style: "percent",
    maximumFractionDigits: 0,
    signDisplay: "exceptZero",
  }).format(ratio)

/** US becomes United States, or الولايات المتحدة. */
export const formatCountry = (code: string, locale: Locale) =>
  new Intl.DisplayNames(locales[locale].intl, { type: "region" }).of(code) ??
  code

/** Rates are stored in hundredths of a percent: 825 is 8.25%. */
export const formatPercent = (rate: number, locale: Locale) =>
  new Intl.NumberFormat(locales[locale].intl, {
    style: "percent",
    maximumFractionDigits: 2,
  }).format(rate / 10_000)
