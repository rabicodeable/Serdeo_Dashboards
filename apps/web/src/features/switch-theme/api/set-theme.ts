"use server"

import { isTheme } from "@/shared/theme"
import { writeTheme } from "@/shared/theme/index.server"

/** Saved in this app only, so it does not go through the API. */
export async function setTheme(theme: string) {
  if (isTheme(theme)) await writeTheme(theme)
}
