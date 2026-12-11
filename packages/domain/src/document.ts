import { taxOn } from "./tax"

type Line = {
  /** In hundredths, so one and a half hours is 150. */
  quantity: number
  price: number
  /** The customer may leave it out of a quote. */
  optional?: boolean
  chosen?: boolean
}

export const lineTotal = ({ quantity, price }: Line) =>
  Math.round((quantity * price) / 100)

const isCounted = ({ optional, chosen }: Line) => !optional || chosen === true

/**
 * The one calculation behind every quote and invoice. Rates are in hundredths
 * of a percent. The discount comes off before tax.
 */
export function documentTotals(
  lines: readonly Line[],
  rates: { discount: number; tax: number; deposit?: number },
) {
  const subtotal = lines
    .filter(isCounted)
    .reduce((sum, line) => sum + lineTotal(line), 0)
  const discount = taxOn(subtotal, rates.discount)
  const tax = taxOn(subtotal - discount, rates.tax)
  const total = subtotal - discount + tax

  return {
    subtotal,
    discount,
    tax,
    total,
    deposit: taxOn(total, rates.deposit ?? 0),
  }
}
