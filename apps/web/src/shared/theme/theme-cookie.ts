import "server-only"

import { cookies } from "next/headers"

import { defaultTheme, isTheme, type Theme } from "./themes"

const name = "theme"
const oneYear = 60 * 60 * 24 * 365

export async function readTheme(): Promise<Theme> {
  const value = (await cookies()).get(name)?.value
  return isTheme(value) ? value : defaultTheme
}

export async function writeTheme(theme: Theme) {
  const store = await cookies()
  store.set(name, theme, {
    httpOnly: true,
    maxAge: oneYear,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })
}
