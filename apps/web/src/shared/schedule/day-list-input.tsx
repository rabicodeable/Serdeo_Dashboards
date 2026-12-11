"use client"

import { useTranslations } from "next-intl"

import { CloseIcon } from "@serdeo/ui/marks"
import { DateInput } from "@serdeo/ui/patterns/date-input"
import { useFormat } from "@/shared/format"

/** Holidays or days off: choose a date to add it, press a date to remove it. */
export function DayListInput({
  id,
  value,
  onChange,
}: {
  id?: string
  value: string[]
  onChange: (value: string[]) => void
}) {
  const t = useTranslations("schedule")
  const format = useFormat()

  return (
    <div className="flex flex-col gap-3">
      <DateInput
        id={id}
        placeholder={t("addDay")}
        value=""
        min={format.today()}
        onChange={(day) =>
          day && onChange([...new Set([...value, day])].sort())
        }
      />
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((day) => (
            <li key={day}>
              <button
                type="button"
                aria-label={t("removeDay", { day: format.date(day) })}
                onClick={() => onChange(value.filter((other) => other !== day))}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-secondary px-3 text-[0.8125rem] font-medium outline-none hover:bg-input focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {format.date(day)}
                <CloseIcon className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
