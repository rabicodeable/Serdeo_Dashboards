"use client"

import { useId, type ReactNode } from "react"

import { Switch } from "@serdeo/ui/components/switch"

/** One thing to turn on or off, with words that say what happens. */
export function SwitchRow({
  title,
  text,
  checked,
  disabled,
  onChange,
}: {
  title: ReactNode
  text?: ReactNode
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
}) {
  const id = useId()

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p id={id} className="font-medium">
          {title}
        </p>
        {text && (
          <p
            id={`${id}-text`}
            className="text-[0.8125rem] text-muted-foreground"
          >
            {text}
          </p>
        )}
      </div>
      <Switch
        aria-labelledby={id}
        aria-describedby={text ? `${id}-text` : undefined}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
      />
    </div>
  )
}
