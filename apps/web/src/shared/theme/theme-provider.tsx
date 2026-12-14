"use client"

import {
  createContext,
  use,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { themeClass, type Theme } from "./themes"

const ThemeContext = createContext<{
  theme: Theme
  setTheme: (theme: Theme) => void
}>({ theme: "system", setTheme: () => undefined })

/** Holds the theme the root layout read from the cookie. */
export function ThemeProvider({
  initial,
  children,
}: {
  initial: Theme
  children: ReactNode
}) {
  const [theme, setState] = useState(initial)

  const setTheme = (next: Theme) => {
    const root = document.documentElement
    root.classList.remove("dark", "system")
    if (themeClass(next)) root.classList.add(themeClass(next))
    setState(next)
  }

  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>
}

export const useTheme = () => use(ThemeContext)

const darkQuery = "(prefers-color-scheme: dark)"
const subscribe = (change: () => void) => {
  const query = matchMedia(darkQuery)
  query.addEventListener("change", change)
  return () => query.removeEventListener("change", change)
}

/** True when the page is dark right now, also when it follows the device. */
export function useIsDark() {
  const { theme } = useTheme()
  const deviceDark = useSyncExternalStore(
    subscribe,
    () => matchMedia(darkQuery).matches,
    () => false,
  )
  return theme === "dark" || (theme === "system" && deviceDark)
}
