import { email, isoDate, phone, text } from "@serdeo/contracts/fields"
import { describe, expect, it } from "vitest"
import { z } from "zod"

import { describeIssue } from "./describe-issue"

const firstKey = (schema: z.ZodType, value: unknown) => {
  const result = schema.safeParse(value, {
    error: (issue) => describeIssue(issue).key,
  })
  return result.error?.issues[0]?.message
}

describe("describeIssue", () => {
  it.each([
    ["empty text", text(), "", "required"],
    ["only spaces", text(), "  ", "required"],
    ["missing value", text(), undefined, "required"],
    ["long text", text(3), "four", "maxLength"],
    ["short text", z.string().min(8), "short", "minLength"],
    ["empty email", email, "", "required"],
    ["bad email", email, "owner@", "email"],
    ["bad phone", phone, "123", "phone"],
    ["impossible date", isoDate, "2026-02-30", "date"],
    ["empty choice", z.enum(["a", "b"]), "", "required"],
    ["unknown choice", z.enum(["a", "b"]), "c", "option"],
    ["small number", z.number().min(5), 2, "min"],
    ["large number", z.number().max(5), 9, "max"],
    ["wrong type", z.number(), "x", "invalid"],
  ])("%s", (_, schema, value, key) => {
    expect(firstKey(schema, value)).toBe(key)
  })
})
