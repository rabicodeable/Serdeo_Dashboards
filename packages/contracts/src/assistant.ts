import { z } from "zod"

import { note, text } from "./fields"

export const tones = ["friendly", "formal", "short"] as const
export const rules = ["auto", "ask", "off"] as const

export const behaviourForm = z.object({
  tone: z.enum(tones),
  instructions: note(2000),
  /** What it may do by itself. The owner decides for each action. */
  book: z.enum(rules),
  change: z.enum(rules),
  pay: z.enum(rules),
})

export const questionsForm = z.object({
  questions: z
    .array(z.object({ question: text(200), answer: text(1000) }))
    .max(50),
})

const host = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i

export const websiteForm = z.object({
  on: z.boolean(),
  greeting: z.object({ en: text(120), ar: note(120) }),
  /** One address on each line. The chat does not load anywhere else. */
  sites: z
    .string()
    .trim()
    .max(1000)
    .refine(
      (lines) =>
        !lines || lines.split("\n").every((line) => host.test(line.trim())),
      { params: { message: "sites" } },
    ),
})

/** The parts that are a form. Each one is saved by itself. */
export const assistantForms = {
  behaviour: behaviourForm,
  questions: questionsForm,
  website: websiteForm,
}

export const assistant = z.object({
  on: z.boolean(),
  ...assistantForms,
  credits: z.object({ used: z.number().int(), limit: z.number().int() }),
  /** This month. */
  results: z.object({
    chats: z.number().int(),
    bookings: z.number().int(),
    leads: z.number().int(),
    handedOver: z.number().int(),
  }),
  embedCode: z.string(),
})

export const testInput = z.object({ text: text(500) })
export const testAnswer = z.object({ text: z.string() })

export type Assistant = z.infer<typeof assistant>
export type AssistantForm = keyof typeof assistantForms
