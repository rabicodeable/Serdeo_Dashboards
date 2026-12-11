"use client"

import { cn } from "cn"
import { useRef, useState } from "react"

import { CalendarIcon } from "@serdeo/ui/icons"
import { Button } from "@serdeo/ui/components/button"
import { Calendar } from "@serdeo/ui/components/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@serdeo/ui/components/popover"
import { fromIsoDate, toIsoDate } from "../lib/iso-date"
import { type FieldControl } from "./form-field"
import { useUi } from "./ui-provider"

type DateInputProps = Partial<Omit<FieldControl, "value" | "onChange">> & {
  /** A day such as 2026-12-31. Empty string means nothing is chosen yet. */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** First and last day that can be chosen. */
  min?: string
  max?: string
}

export function DateInput({
  value,
  onChange,
  onBlur,
  placeholder,
  min,
  max,
  name,
  id,
  // A button cannot carry it. The label and the error text say it instead
  "aria-required": _,
  ...trigger
}: DateInputProps) {
  const { dir, labels, calendarLocale, formatDate } = useUi()
  const [open, setOpen] = useState(false)
  const content = useRef<HTMLDivElement>(null)
  const selected = fromIsoDate(value)
  const before = min ? fromIsoDate(min) : undefined
  const after = max ? fromIsoDate(max) : undefined

  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (!next) onBlur?.()
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            className={cn(
              "w-full justify-between px-3 text-base font-normal md:text-sm",
              !selected && "text-muted-foreground",
            )}
          />
        }
        id={id}
        // Screen readers hear the label and the chosen day
        aria-labelledby={id && `${id}-label ${id}`}
        {...trigger}
      >
        {selected ? formatDate(value) : (placeholder ?? labels.chooseDate)}
        <CalendarIcon className="text-muted-foreground" />
      </PopoverTrigger>
      {name && <input type="hidden" name={name} value={value} />}
      <PopoverContent
        ref={content}
        className="w-auto p-1"
        align="start"
        // Start on the chosen day or today, not on the month arrows
        initialFocus={() =>
          content.current?.querySelector<HTMLElement>(
            "[role=gridcell] button[tabindex='0']",
          )
        }
      >
        <Calendar
          mode="single"
          dir={dir}
          locale={calendarLocale}
          selected={selected}
          defaultMonth={selected ?? before}
          startMonth={before}
          endMonth={after}
          disabled={[
            ...(before ? [{ before }] : []),
            ...(after ? [{ after }] : []),
          ]}
          onSelect={(date) => {
            if (date) onChange(toIsoDate(date))
            changeOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
