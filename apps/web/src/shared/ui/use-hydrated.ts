"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => undefined

/**
 * False while the page from the server is being taken over, true after.
 * For values the server cannot know yet, so both draw the same first.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
