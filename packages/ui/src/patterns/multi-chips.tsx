"use client"

import { type ReactNode } from "react"

import { type FieldControl } from "./form-field"

/** Choose one or more from a few short options. */
export function MultiChips<V extends string>({
  options,
  value,
  onChange,
  onBlur,
  id,
  ref,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}: Partial<Omit<FieldControl, "value" | "onChange">> & {
  options: readonly { value: V; label: ReactNode }[]
  value: readonly V[]
  onChange: (value: V[]) => void
}) {
  return (
    <div
      role="group"
      aria-labelledby={id && `${id}-label`}
      aria-describedby={describedBy}
      data-invalid={invalid}
      className="flex flex-wrap gap-2"
    >
      {options.map((option, index) => (
        <label key={option.value} className="relative">
          <input
            ref={index === 0 ? ref : undefined}
            type="checkbox"
            checked={value.includes(option.value)}
            onChange={({ target }) =>
              onChange(
                target.checked
                  ? [...value, option.value]
                  : value.filter((other) => other !== option.value),
              )
            }
            onBlur={onBlur}
            className="peer absolute inset-0 cursor-pointer opacity-0"
          />
          <span className="grid h-(--control) place-items-center rounded-full border border-input bg-card px-4 font-medium transition-colors peer-checked:border-primary peer-checked:bg-accent peer-checked:text-accent-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  )
}
