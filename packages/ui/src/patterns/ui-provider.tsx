"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"
import { createContext, use, type ReactNode } from "react"
import { type DayPickerLocale } from "react-day-picker"

import { Toaster } from "@serdeo/ui/components/toast"
import { TooltipProvider } from "@serdeo/ui/components/tooltip"

export type UiLabels = Record<
  | "back"
  | "cancel"
  | "chooseDate"
  | "chooseOption"
  | "clear"
  | "clearAll"
  | "close"
  | "hidePassword"
  | "loading"
  | "moreActions"
  | "next"
  | "nothingFound"
  | "optional"
  | "pages"
  | "previous"
  | "reasonRequired"
  | "search"
  | "selectAll"
  | "selectRow"
  | "showPassword"
  | "tryAgain",
  string
> & {
  range: (from: number, to: number, total: number) => string
}

export type UiSettings = {
  dir: "ltr" | "rtl"
  /** Language of the calendar. */
  calendarLocale: DayPickerLocale
  formatDate: (isoDate: string) => string
  labels: UiLabels
}

const UiContext = createContext<UiSettings | null>(null)

/** Gives every shared component its language and direction, so this package holds no text. */
export function UiProvider({
  children,
  ...settings
}: UiSettings & { children: ReactNode }) {
  return (
    <UiContext value={settings}>
      <DirectionProvider direction={settings.dir}>
        <TooltipProvider delay={400}>
          {children}
          <Toaster />
        </TooltipProvider>
      </DirectionProvider>
    </UiContext>
  )
}

export function useUi() {
  const settings = use(UiContext)
  if (!settings) throw new Error("Wrap the app in UiProvider")
  return settings
}
