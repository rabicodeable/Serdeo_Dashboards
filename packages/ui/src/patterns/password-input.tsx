"use client"

import { useState, type ComponentProps } from "react"

import { Input } from "@serdeo/ui/components/input"
import { HideIcon, ShowIcon } from "@serdeo/ui/icons"
import { useUi } from "./ui-provider"

export function PasswordInput(
  props: Omit<ComponentProps<typeof Input>, "type">,
) {
  const { labels } = useUi()
  const [visible, setVisible] = useState(false)
  const Glyph = visible ? HideIcon : ShowIcon

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        dir="ltr"
        className="ps-3 pe-11"
      />
      <button
        type="button"
        aria-label={visible ? labels.hidePassword : labels.showPassword}
        onClick={() => setVisible(!visible)}
        className="absolute inset-y-0 end-0 grid w-11 place-items-center rounded-e-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Glyph className="size-4.5" />
      </button>
    </div>
  )
}
