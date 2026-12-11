"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"
import { createContext, use, type ReactNode } from "react"
import { type DayPickerLocale } from "react-day-picker"

export type UiSettings = {
  dir: "ltr" | "rtl"
  /** Language of the calendar. */
  calendarLocale: DayPickerLocale
  formatDate: (isoDate: string) => string
  labels: {
    loading: string
    optional: string
    chooseOption: string
    chooseDate: string
  }
}

const UiContext = createContext<UiSettings | null>(null)

/** Gives every shared component its language and direction, so this package holds no text. */
export function UiProvider({
  children,
  ...settings
}: UiSettings & { children: ReactNode }) {
  return (
    <UiContext value={settings}>
      <DirectionProvider direction={settings.dir}>{children}</DirectionProvider>
    </UiContext>
  )
}

export function useUi() {
  const settings = use(UiContext)
  if (!settings) throw new Error("Wrap the app in UiProvider")
  return settings
}
