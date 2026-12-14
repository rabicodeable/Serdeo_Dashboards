"use client"

import { cn } from "cn"
import { useId, useState } from "react"

import { Checkbox } from "@serdeo/ui/components/checkbox"
import { Input } from "@serdeo/ui/components/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@serdeo/ui/components/popover"
import { AddIcon } from "@serdeo/ui/icons"
import { CloseIcon } from "@serdeo/ui/marks"
import { useUi } from "./ui-provider"

type FilterPillProps<V extends string> = {
  label: string
  options: readonly { value: V; label: string }[]
  values: readonly V[]
  onChange: (values: V[]) => void
}

const pill =
  "inline-flex h-9 items-center border text-[0.8125rem] font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:h-8"
const pillOn = "border-primary/35 bg-accent text-accent-foreground"
const pillOff =
  "gap-1.5 rounded-full border-dashed border-muted-foreground/50 px-3 text-muted-foreground hover:bg-card hover:text-foreground"

/** Dashed when off. When on it shows its value and can be cleared without opening it. */
export function FilterPill<V extends string>({
  label,
  options,
  values,
  onChange,
}: FilterPillProps<V>) {
  const { labels } = useUi()
  const id = useId()
  const [text, setText] = useState("")
  const chosen = options.filter(({ value }) => values.includes(value))
  const shown = options.filter((option) =>
    option.label.toLowerCase().includes(text.trim().toLowerCase()),
  )

  const toggle = (value: V) =>
    onChange(
      values.includes(value)
        ? values.filter((other) => other !== value)
        : [...values, value],
    )

  return (
    <span className="inline-flex shrink-0">
      <Popover onOpenChange={() => setText("")}>
        <PopoverTrigger
          className={cn(
            pill,
            chosen.length
              ? `${pillOn} max-w-64 rounded-s-full border-e-0 ps-3 pe-2`
              : pillOff,
          )}
        >
          {chosen.length ? (
            <span className="truncate">
              {label}: <b className="font-semibold">{chosen[0]?.label}</b>
              {chosen.length > 1 && ` +${chosen.length - 1}`}
            </span>
          ) : (
            <>
              <AddIcon className="size-4" />
              {label}
            </>
          )}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={label}
          className="w-64 gap-1 rounded-xl p-2"
        >
          {options.length > 7 && (
            <Input
              aria-label={labels.search}
              placeholder={labels.search}
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="mb-1"
            />
          )}
          <div className="max-h-72 overflow-y-auto">
            {shown.map((option) => (
              <label
                key={option.value}
                htmlFor={`${id}-${option.value}`}
                className="flex min-h-(--control) cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-muted"
              >
                <Checkbox
                  id={`${id}-${option.value}`}
                  checked={values.includes(option.value)}
                  onCheckedChange={() => toggle(option.value)}
                />
                {option.label}
              </label>
            ))}
            {!shown.length && (
              <p className="p-2 text-muted-foreground">{labels.nothingFound}</p>
            )}
          </div>
        </PopoverContent>
      </Popover>
      {chosen.length > 0 && (
        <button
          type="button"
          aria-label={`${labels.clear}: ${label}`}
          onClick={() => onChange([])}
          className={cn(
            pill,
            pillOn,
            "rounded-e-full border-s-0 ps-1 pe-2.5 hover:bg-primary/20",
          )}
        >
          <CloseIcon className="size-3.5" />
        </button>
      )}
    </span>
  )
}
