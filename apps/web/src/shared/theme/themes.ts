/** Light, dark, or whatever the device is set to. */
export const themes = ["light", "dark", "system"] as const

export type Theme = (typeof themes)[number]

export const defaultTheme: Theme = "system"

export const isTheme = (value: unknown): value is Theme =>
  themes.includes(value as Theme)

/** The class on <html> that theme.css reads. Light needs none. */
export const themeClass = (theme: Theme) => (theme === "light" ? "" : theme)
