"use client"

import { useEffect } from "react"

/** The browser asks before a tab with unsaved changes is closed or reloaded. */
export function useUnsavedWarning(active: boolean) {
  useEffect(() => {
    if (!active) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [active])
}
