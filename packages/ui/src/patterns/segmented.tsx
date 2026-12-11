"use client"

import { type ReactNode } from "react"

/** Two or three ways to look at one thing, next to each other. */
export const Segmented = <V extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: V; label: ReactNode }[]
  value: V
  onChange: (value: V) => void
}) => (
  <div
    role="group"
    aria-label={label}
    className="inline-flex shrink-0 self-start rounded-lg bg-secondary p-0.5"
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className="h-[calc(var(--control)-0.25rem)] rounded-md px-3.5 font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
      >
        {option.label}
      </button>
    ))}
  </div>
)
