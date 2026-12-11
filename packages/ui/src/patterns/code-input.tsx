"use client"

import { cn } from "cn"
import { type ComponentProps } from "react"

const length = 6

/** Six boxes over one real input, so pasting, phone autofill and screen readers just work. */
export function CodeInput({
  value,
  onChange,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "className"> & {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div dir="ltr" className="relative">
      <input
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        value={value}
        onChange={(event) =>
          onChange(event.target.value.replace(/\D/g, "").slice(0, length))
        }
        className="peer absolute inset-0 z-10 w-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none"
        {...props}
      />
      <div
        aria-hidden="true"
        className="group grid grid-cols-6 gap-2 peer-aria-invalid:[&>span]:border-destructive"
      >
        {Array.from({ length }, (_, index) => (
          <span
            key={index}
            className={cn(
              "grid h-13 place-items-center rounded-xl border border-input bg-card text-xl font-semibold transition-colors",
              index === Math.min(value.length, length - 1) &&
                "in-[:focus-within]:border-ring in-[:focus-within]:ring-3 in-[:focus-within]:ring-ring/30",
            )}
          >
            {value[index]}
          </span>
        ))}
      </div>
    </div>
  )
}
