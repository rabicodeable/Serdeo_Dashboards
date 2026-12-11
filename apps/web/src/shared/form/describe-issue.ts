import { type Messages } from "@serdeo/i18n/messages"
import { type z } from "zod"

type Key = keyof Messages["validation"]

const formats: Record<string, Key> = { email: "email", date: "date" }

const isEmpty = (value: unknown) => value == null || value === ""

/** Turns a failed check into a message key. The wording lives in validation.json. */
export function describeIssue(issue: z.core.$ZodRawIssue): {
  key: Key
  values?: Record<string, number>
} {
  switch (issue.code) {
    case "invalid_type":
      return { key: isEmpty(issue.input) ? "required" : "invalid" }
    case "invalid_value":
      return { key: isEmpty(issue.input) ? "required" : "option" }
    case "invalid_format":
      return { key: formats[String(issue.format)] ?? "invalid" }
    case "too_small": {
      const min = Number(issue.minimum)
      if (issue.origin === "array") return { key: "chooseOne" }
      if (issue.origin !== "string") return { key: "min", values: { min } }
      return min === 1
        ? { key: "required" }
        : { key: "minLength", values: { min } }
    }
    case "too_big": {
      const max = Number(issue.maximum)
      return {
        key: issue.origin === "string" ? "maxLength" : "max",
        values: { max },
      }
    }
    case "custom":
      return { key: (issue.params?.message as Key | undefined) ?? "invalid" }
    default:
      return { key: "invalid" }
  }
}
