"use client"

import { type ReactNode } from "react"

/** Switches between views of the same data, or parts of the same record. */
export const ViewTabs = <V extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: V; label: ReactNode; count?: number }[]
  value: V
  onChange: (value: V) => void
}) => (
  <div
    role="group"
    aria-label={label}
    className="-mx-4 no-scrollbar flex gap-5 overflow-x-auto border-b px-4 md:mx-0 md:px-0"
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className="group flex h-11 shrink-0 items-center gap-2 border-b-2 border-transparent px-0.5 font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:rounded focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-pressed:border-primary aria-pressed:text-foreground"
      >
        {option.label}
        {option.count != null && (
          <span className="min-w-5 rounded-full bg-secondary px-1.5 text-center text-[0.8125rem] leading-5 group-aria-pressed:bg-accent group-aria-pressed:text-accent-foreground">
            {option.count}
          </span>
        )}
      </button>
    ))}
  </div>
)
