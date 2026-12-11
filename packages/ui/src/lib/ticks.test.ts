import { expect, it } from "vitest"

import { ticks } from "./ticks"

it("uses round numbers that cover the highest value", () => {
  expect(ticks(87)).toEqual([0, 25, 50, 75, 100])
  expect(ticks(128_000)).toEqual([0, 50_000, 100_000, 150_000, 200_000])
  expect(ticks(0)).toEqual([0, 0.25, 0.5, 0.75, 1])
})
