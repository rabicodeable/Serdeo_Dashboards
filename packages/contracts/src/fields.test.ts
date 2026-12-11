import { describe, expect, it } from "vitest"

import { email, isoDate, phone, text } from "./fields"

describe("text", () => {
  it("trims and rejects blank or long values", () => {
    expect(text().parse("  Leak repair ")).toBe("Leak repair")
    expect(text().safeParse("   ").success).toBe(false)
    expect(text(3).safeParse("four").success).toBe(false)
  })
})

describe("email", () => {
  it("normalises a valid address", () => {
    expect(email.parse(" Owner@Example.COM ")).toBe("owner@example.com")
  })

  it.each(["", "owner", "owner@", "a b@example.com"])("rejects %j", (value) => {
    expect(email.safeParse(value).success).toBe(false)
  })
})

describe("phone", () => {
  it("keeps only the international number", () => {
    expect(phone.parse("+1 (512) 555-0121")).toBe("+15125550121")
    expect(phone.parse("+965 5000 0000")).toBe("+96550000000")
  })

  it.each(["5125550121", "+0123456789", "+12", "+1512555o121"])(
    "rejects %j",
    (value) => {
      expect(phone.safeParse(value).success).toBe(false)
    },
  )
})

describe("isoDate", () => {
  it("accepts real calendar days only", () => {
    expect(isoDate.parse("2028-02-29")).toBe("2028-02-29")
    expect(isoDate.safeParse("2026-02-29").success).toBe(false)
    expect(isoDate.safeParse("31/12/2026").success).toBe(false)
  })
})
