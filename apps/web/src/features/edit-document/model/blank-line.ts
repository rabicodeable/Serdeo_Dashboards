import { type documentInput } from "@serdeo/contracts/billing"
import { type z } from "zod"

type Line = z.input<typeof documentInput>["lines"][number]

/** The price starts empty, so nobody sends a zero by mistake. */
export const blankLine: Line = {
  name: "",
  quantity: 100,
  price: null as unknown as number,
  optional: false,
}
