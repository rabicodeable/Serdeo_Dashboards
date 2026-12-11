import { expect, it } from "vitest"

import { locales, type Locale } from "../locales"
import { loadMessages } from "./index"

type Tree = { [key: string]: string | Tree }

/** Every message as "path.to.key" with the names of its placeholders. */
const flatten = (tree: Tree, path = ""): Map<string, string> =>
  new Map(
    Object.entries(tree).flatMap(([key, value]): [string, string][] => {
      const at = path ? `${path}.${key}` : key
      if (typeof value !== "string") return [...flatten(value, at)]
      const names = [...value.matchAll(/\{(\w+)\s*[,}]/g)].map(([, n]) => n)
      return [[at, [...new Set(names)].sort().join()]]
    }),
  )

const others = Object.keys(locales).filter((l) => l !== "en") as Locale[]

it.each(others)("%s has the same messages as English", async (locale) => {
  expect(flatten(await loadMessages(locale))).toEqual(
    flatten(await loadMessages("en")),
  )
})
