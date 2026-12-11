import { expect, it } from "vitest"

import { safeNext } from "./index"

it.each([
  ["/jobs?view=check", "/jobs?view=check"],
  ["https://evil.example", "/"],
  ["//evil.example", "/"],
  ["/\\evil.example", "/"],
  ["javascript:alert(1)", "/"],
  ["/\t/evil.example", "/"],
  ["/\n/evil.example", "/"],
  ["/%09/evil.example", "/%09/evil.example"],
  ["/jobs#top", "/jobs#top"],
  [null, "/"],
])("after sign-in, %s leads to %s", (next, page) => {
  expect(safeNext(next)).toBe(page)
})
