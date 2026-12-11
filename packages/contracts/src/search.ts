import { z } from "zod"

import { id } from "./fields"

/** Kinds of record the search menu can find. Each person gets only the kinds they may see. */
export const searchKinds = [
  "customer",
  "job",
  "quote",
  "invoice",
  "lead",
  "business",
  "ticket",
] as const

export const searchResults = z.array(
  z.object({
    kind: z.enum(searchKinds),
    id,
    title: z.string(),
    /** A phone number, a customer name, a status. */
    detail: z.string(),
  }),
)

export type SearchResult = z.infer<typeof searchResults>[number]
