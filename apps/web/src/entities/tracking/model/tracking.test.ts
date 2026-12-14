import { describe, expect, it } from "vitest"

import { initialsOf, isStale, minutesUntil, usesMiles } from "./tracking"

describe("tracking helpers", () => {
  const now = Date.parse("2026-12-14T10:00:00Z")

  it("counts whole minutes to arrival, never below zero", () => {
    expect(minutesUntil("2026-12-14T10:06:20Z", now)).toBe(6)
    expect(minutesUntil("2026-12-14T09:58:00Z", now)).toBe(0)
  })

  it("marks a phone silent for over 10 minutes", () => {
    expect(isStale("2026-12-14T09:55:00Z", now)).toBe(false)
    expect(isStale("2026-12-14T09:49:00Z", now)).toBe(true)
    expect(isStale(null, now)).toBe(false)
  })

  it("uses miles only in the US and the UK", () => {
    expect(usesMiles("US")).toBe(true)
    expect(usesMiles("GB")).toBe(true)
    expect(usesMiles("AE")).toBe(false)
  })

  it("takes two initials", () => {
    expect(initialsOf("ali  hassan khan")).toBe("AH")
  })
})
