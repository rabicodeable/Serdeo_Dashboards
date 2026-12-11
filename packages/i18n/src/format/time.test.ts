import { expect, it } from "vitest"

import { formatTime, todayIn } from "./time"

it("reads minutes as a time of day", () => {
  expect(formatTime(570, "en").replace(/\s/g, " ")).toBe("9:30 AM")
})

it("knows the day of the business, not of the viewer", () => {
  const now = new Date("2026-12-31T22:00:00Z")
  expect(todayIn("America/Chicago", now)).toBe("2026-12-31")
  expect(todayIn("Asia/Dubai", now)).toBe("2027-01-01")
})
