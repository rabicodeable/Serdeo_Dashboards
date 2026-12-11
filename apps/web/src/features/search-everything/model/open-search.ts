/** The menu is drawn once, in the app shell. Any button can open it. */
export const searchEvent = "serdeo:search"

export const openSearch = () => window.dispatchEvent(new Event(searchEvent))

/** Ctrl+K on Windows, Cmd+K on a Mac. */
export const isShortcut = (event: KeyboardEvent) =>
  event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)
