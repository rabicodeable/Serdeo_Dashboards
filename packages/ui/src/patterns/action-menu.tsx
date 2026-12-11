"use client"

import { Button } from "@serdeo/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@serdeo/ui/components/dropdown-menu"
import { MoreIcon } from "@serdeo/ui/icons"
import { type Icon } from "../lib/create-icon"
import { useUi } from "./ui-provider"

export type Action = {
  label: string
  icon?: Icon
  onSelect: () => void
  destructive?: boolean
}

/** Less important actions. Falsy entries are skipped, so a page can write `allowed && {...}`. */
export function ActionMenu({
  actions,
  label,
}: {
  actions: (Action | false | null | undefined)[]
  label?: string
}) {
  const { labels } = useUi()
  const shown = actions.filter((action) => !!action)
  if (!shown.length) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label ?? labels.moreActions}
          />
        }
      >
        <MoreIcon className="rotate-90" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {shown.map((action) => (
          <DropdownMenuItem
            key={action.label}
            variant={action.destructive ? "destructive" : "default"}
            onClick={action.onSelect}
          >
            {action.icon && <action.icon />}
            {action.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
