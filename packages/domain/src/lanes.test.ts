import { expect, it } from "vitest"

import { toLanes } from "./lanes"

const visit = (start: number, duration: number) => ({ start, duration })
const shape = (items: ReturnType<typeof visit>[]) =>
  toLanes(items).map(({ item, lane, lanes }) => [item.start, lane, lanes])

it("shares the width only between visits that overlap", () => {
  expect(shape([visit(540, 60), visit(570, 60), visit(720, 60)])).toEqual([
    [540, 0, 2],
    [570, 1, 2],
    [720, 0, 1],
  ])
})

it("uses a lane again when it is free", () => {
  expect(shape([visit(540, 120), visit(540, 30), visit(600, 30)])).toEqual([
    [540, 0, 2],
    [540, 1, 2],
    [600, 1, 2],
  ])
})

it("keeps visits that follow each other in one lane", () => {
  expect(shape([visit(540, 60), visit(600, 60)])).toEqual([
    [540, 0, 1],
    [600, 0, 1],
  ])
})
