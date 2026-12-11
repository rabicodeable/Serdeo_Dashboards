import { describe, expect, it } from "vitest"

import { formatAgo, formatTime, todayIn } from "./time"

it("reads minutes as a time of day", () => {
  expect(formatTime(570, "en").replace(/\s/g, " ")).toBe("9:30 AM")
})

it("knows the day of the business, not of the viewer", () => {
  const now = new Date("2026-12-31T22:00:00Z")
  expect(todayIn("America/Chicago", now)).toBe("2026-12-31")
  expect(todayIn("Asia/Dubai", now)).toBe("2027-01-01")
})

describe("formatAgo", () => {
  const now = Date.parse("2026-12-12T12:00:00Z")
  const at = (minutes: number) => new Date(now - minutes * 60_000).toISOString()

  it("says how long ago, and the date after a week", () => {
    expect(formatAgo(at(0), "en", "UTC", now)).toBe("this minute")
    expect(formatAgo(at(5), "en", "UTC", now)).toBe("5 min. ago")
    expect(formatAgo(at(180), "en", "UTC", now)).toBe("3 hr. ago")
    expect(formatAgo(at(60 * 24), "en", "UTC", now)).toBe("yesterday")
    expect(formatAgo(at(60 * 24 * 10), "en", "UTC", now)).toBe(
      "Dec 2, 12:00 PM",
    )
  })
})
