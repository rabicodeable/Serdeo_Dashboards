import { z } from "zod"

export const pageSize = 10

/** One page of any list. `counts` is the number of rows in each view. */
export const listOf = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    total: z.number().int(),
    counts: z.record(z.string(), z.number().int()),
  })
