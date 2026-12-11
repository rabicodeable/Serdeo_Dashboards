"use client"

import { type ReactNode } from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@serdeo/ui/components/select"
import { type FieldControl } from "./form-field"
import { useUi } from "./ui-provider"

type SelectInputProps = Partial<Omit<FieldControl, "value" | "onChange">> & {
  options: readonly { value: string; label: ReactNode }[]
  /** Empty string means nothing is chosen yet. */
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SelectInput({
  options,
  value,
  onChange,
  placeholder,
  name,
  disabled,
  ...trigger
}: SelectInputProps) {
  const { labels } = useUi()

  return (
    <Select
      items={options}
      value={value || null}
      onValueChange={(next) => onChange(next ?? "")}
      name={name}
      disabled={disabled}
    >
      <SelectTrigger className="w-full" {...trigger}>
        <SelectValue placeholder={placeholder ?? labels.chooseOption} />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
