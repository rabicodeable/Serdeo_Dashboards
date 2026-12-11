import { expect, it } from "vitest"

import { documentTotals } from "./document"

const rates = { discount: 1000, tax: 825, deposit: 2000 }

it("takes the discount off before tax", () => {
  expect(documentTotals([{ quantity: 200, price: 5000 }], rates)).toEqual({
    subtotal: 10_000,
    discount: 1000,
    tax: 743,
    total: 9743,
    deposit: 1949,
  })
})

it("counts an optional line only when the customer chose it", () => {
  const line = { quantity: 100, price: 5000, optional: true }
  const none = { discount: 0, tax: 0 }
  expect(documentTotals([line], none).total).toBe(0)
  expect(documentTotals([{ ...line, chosen: true }], none).total).toBe(5000)
})

it("rounds part quantities to whole minor units", () => {
  const none = { discount: 0, tax: 0 }
  expect(documentTotals([{ quantity: 150, price: 333 }], none).total).toBe(500)
})
