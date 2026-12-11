"use client"

import { Combobox } from "@base-ui/react/combobox"
import { useMemo } from "react"

import { Input } from "@serdeo/ui/components/input"
import { ChevronDownIcon } from "@serdeo/ui/icons"
import { TickIcon } from "@serdeo/ui/marks"
import { type FieldControl } from "./form-field"
import { useUi } from "./ui-provider"

type Option = { value: string; label: string; note?: string }

type SearchSelectProps = Partial<Omit<FieldControl, "value" | "onChange">> & {
  options: readonly Option[]
  /** Empty string means nothing is chosen yet. */
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

/** A dropdown to type in, for long lists such as customers. */
export function SearchSelect({
  options,
  value,
  onChange,
  placeholder,
  name,
  disabled,
  ref,
  "aria-required": required,
  ...input
}: SearchSelectProps) {
  const { labels } = useUi()
  const selected = useMemo(
    () => options.find((option) => option.value === value) ?? null,
    [options, value],
  )

  return (
    <Combobox.Root
      items={options}
      value={selected}
      onValueChange={(option) => onChange(option?.value ?? "")}
      name={name}
      disabled={disabled}
      required={required}
    >
      <div className="relative">
        <Combobox.Input
          ref={ref}
          render={<Input className="pe-10" />}
          placeholder={placeholder ?? labels.chooseOption}
          {...input}
        />
        <ChevronDownIcon className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-muted-foreground" />
      </div>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="isolate z-60">
          <Combobox.Popup className="max-h-[min(18rem,var(--available-height))] w-(--anchor-width) overflow-y-auto rounded-xl border bg-popover p-1 text-sm shadow-lg">
            <Combobox.Empty className="p-2 text-muted-foreground empty:hidden">
              {labels.nothingFound}
            </Combobox.Empty>
            <Combobox.List>
              {(option: Option) => (
                <Combobox.Item
                  key={option.value}
                  value={option}
                  className="flex min-h-(--control) cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 outline-none data-highlighted:bg-muted"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{option.label}</span>
                    {option.note && (
                      <span className="block truncate text-[0.8125rem] text-muted-foreground">
                        {option.note}
                      </span>
                    )}
                  </span>
                  <Combobox.ItemIndicator>
                    <TickIcon className="size-4 text-primary" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
