"use client"

import { type ReactNode } from "react"

import { type FieldControl } from "./form-field"

/** A few short options that are all visible, such as free times. */
export function ChoiceChips({
  options,
  value,
  onChange,
  onBlur,
  name,
  id,
  ref,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-required": required,
}: Partial<Omit<FieldControl, "value" | "onChange">> & {
  options: readonly { value: string; label: ReactNode }[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={id && `${id}-label`}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      aria-required={required}
      className="grid max-h-44 grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2 overflow-y-auto p-1"
    >
      {options.map((option, index) => (
        <label key={option.value} className="relative">
          <input
            ref={index === 0 ? ref : undefined}
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            onBlur={onBlur}
            className="peer absolute inset-0 cursor-pointer opacity-0"
          />
          <span className="grid h-(--control) place-items-center rounded-lg border border-input bg-card text-[0.8125rem] font-medium transition-colors peer-checked:border-primary peer-checked:bg-accent peer-checked:text-accent-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  )
}
