import { describe, expect, it } from "vitest"

import { findSlots, type Calendar } from "./availability"
import { taxOn } from "./tax"

describe("taxOn", () => {
  it("rounds half up to a whole minor unit", () => {
    expect(taxOn(14_900, 825)).toBe(1229)
    expect(taxOn(10, 500)).toBe(1)
    expect(taxOn(0, 825)).toBe(0)
  })
})

describe("findSlots", () => {
  const monday = "2026-12-14"
  const ali = {
    id: "ali",
    skills: ["plumbing"],
    hours: { 1: [540, 720] as const },
    daysOff: [],
  }
  const calendar: Calendar = {
    hours: { 1: [480, 1080] },
    holidays: ["2026-12-21"],
    workers: [ali],
    bookings: [],
  }
  const visit = { skill: "plumbing", duration: 60, buffer: 15 }
  const starts = (c: Calendar, date = monday, notBefore = 0) =>
    findSlots(c, visit, date, notBefore).map(({ start }) => start)

  it("stays inside the hours of the business and the worker", () => {
    expect(starts(calendar)).toEqual([540, 570, 600, 630, 660])
  })

  it("leaves room around other bookings", () => {
    const booking = {
      technicianId: "ali",
      date: monday,
      start: 600,
      duration: 30,
      buffer: 15,
    }
    // 10:00 to 10:30 plus 15 minutes: the next visit starts at 11:00
    expect(starts({ ...calendar, bookings: [booking] })).toEqual([660])
  })

  it("has no times on holidays, days off, closed days or in the past", () => {
    expect(starts(calendar, "2026-12-21")).toEqual([])
    expect(starts(calendar, "2026-12-15")).toEqual([])
    expect(starts(calendar, monday, 640)).toEqual([660])
    const away = { ...ali, daysOff: [monday] }
    expect(starts({ ...calendar, workers: [away] })).toEqual([])
  })

  it("needs the right skill", () => {
    const other = { ...ali, skills: ["electrical"] }
    expect(starts({ ...calendar, workers: [other] })).toEqual([])
  })
})
