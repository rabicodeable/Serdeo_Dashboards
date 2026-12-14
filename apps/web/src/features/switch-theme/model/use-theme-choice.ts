"use client"

import { useTranslations } from "next-intl"

import { DarkIcon, LightIcon, SystemIcon } from "@serdeo/ui/icons"
import { themes, useTheme, type Theme } from "@/shared/theme"
import { setTheme } from "../api/set-theme"

const icons = { light: LightIcon, dark: DarkIcon, system: SystemIcon }

/** The three choices, the current one, and a change that shows at once and is remembered. */
export function useThemeChoice() {
  const t = useTranslations("shell.theme")
  const { theme, setTheme: show } = useTheme()

  return {
    label: t("label"),
    theme,
    icon: icons[theme],
    options: themes.map((value) => ({
      value,
      label: t(value),
      icon: icons[value],
    })),
    change: (next: Theme) => {
      show(next)
      void setTheme(next)
    },
  }
}
