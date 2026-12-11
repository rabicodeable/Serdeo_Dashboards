"use client"

import { useState } from "react"

import { Input } from "@serdeo/ui/components/input"
import { toAmount, toText } from "../lib/amount"
import { type FieldControl } from "./form-field"

type AmountInputProps = Partial<Omit<FieldControl, "value" | "onChange">> & {
  /** Whole smallest units: cents, fils, or hundredths of a percent. */
  value: number | null | undefined
  onChange: (value: number | null) => void
  decimals?: number
  /** Shown at the end, for example USD or %. */
  unit?: string
}

/** For money, percentages and quantities. The form never sees a fraction. */
export function AmountInput({
  value = null,
  onChange,
  decimals = 2,
  unit,
  ...input
}: AmountInputProps) {
  const [typed, setTyped] = useState("")
  // What was typed stays as it is, until the value changes from outside
  const text = Object.is(toAmount(typed, decimals), value)
    ? typed
    : toText(value, decimals)

  return (
    <div className="relative">
      <Input
        {...input}
        value={text}
        onChange={(event) => {
          setTyped(event.target.value)
          onChange(toAmount(event.target.value, decimals))
        }}
        inputMode={decimals ? "decimal" : "numeric"}
        autoComplete="off"
        dir="ltr"
        className={
          unit ? "pe-12 rtl:ps-12 rtl:pe-3 rtl:text-end" : "rtl:text-end"
        }
      />
      {unit && (
        <span className="pointer-events-none absolute inset-y-0 end-3 grid place-items-center text-[0.8125rem] text-muted-foreground">
          {unit}
        </span>
      )}
    </div>
  )
}
