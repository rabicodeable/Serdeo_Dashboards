"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@serdeo/ui/components/dropdown-menu"
import { Button } from "@serdeo/ui/components/button"
import { isTheme } from "@/shared/theme"
import { useThemeChoice } from "../model/use-theme-choice"

/** Sun, moon or screen in the header. Opens the three choices. */
export function ThemeMenu() {
  const { label, theme, icon: Glyph, options, change } = useThemeChoice()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" aria-label={label} />}
      >
        <Glyph />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={theme}
            onValueChange={(value) => isTheme(value) && change(value)}
          >
            {options.map(({ value, label: name, icon: Icon }) => (
              <DropdownMenuRadioItem key={value} value={value}>
                <Icon />
                {name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
