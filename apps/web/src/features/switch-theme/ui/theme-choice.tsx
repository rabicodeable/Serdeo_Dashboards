"use client"

import { Segmented } from "@serdeo/ui/patterns/segmented"
import { useThemeChoice } from "../model/use-theme-choice"

/** The same three choices side by side, for the phone menu. */
export function ThemeChoice() {
  const { label, theme, options, change } = useThemeChoice()

  return (
    <Segmented
      label={label}
      value={theme}
      onChange={change}
      options={options.map(({ value, label: name, icon: Icon }) => ({
        value,
        label: (
          <span className="flex items-center gap-1.5">
            <Icon className="size-4" />
            {name}
          </span>
        ),
      }))}
    />
  )
}
