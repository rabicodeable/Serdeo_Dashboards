"use client"

import { type ComponentProps } from "react"

import { Button } from "@serdeo/ui/components/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@serdeo/ui/components/tooltip"
import { type Icon } from "../lib/create-icon"

type IconButtonProps = Omit<ComponentProps<typeof Button>, "children"> & {
  icon: Icon
  /** Read by screen readers and shown on hover. */
  label: string
}

export function IconButton({
  icon: Glyph,
  label,
  variant = "ghost",
  size = "icon",
  ...props
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant={variant} size={size} aria-label={label} {...props} />
        }
      >
        <Glyph />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
