"use client"

import { type WeekHours } from "@serdeo/contracts/team"
import { useTranslations } from "next-intl"
import { useMemo } from "react"

import { addDays } from "@serdeo/i18n/format"
import { Switch } from "@serdeo/ui/components/switch"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { useFormat } from "@/shared/format"

/** Any Sunday, to write the names of the days. */
const sunday = "2026-12-13"

/** Opening hours or working hours: a switch and two times for each day. */
export function WeekHoursInput({
  id,
  value,
  onChange,
}: {
  id?: string
  value: WeekHours
  onChange: (value: WeekHours) => void
}) {
  const t = useTranslations("schedule")
  const format = useFormat()

  const times = useMemo(
    () =>
      Array.from({ length: 48 }, (_, index) => ({
        value: String(index * 30),
        label: format.time(index * 30),
      })),
    [format],
  )
  const change = (day: number, patch: Partial<WeekHours[number]>) =>
    onChange(
      value.map((old, index) => (index === day ? { ...old, ...patch } : old)),
    )

  return (
    <ul
      id={id}
      aria-labelledby={id && `${id}-label`}
      className="divide-y rounded-xl border"
    >
      {value.map(({ open, from, to }, day) => {
        const name = format.date(addDays(sunday, day), { weekday: "long" })
        return (
          <li
            key={day}
            className="flex min-h-15 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5"
          >
            <label className="flex w-36 cursor-pointer items-center gap-3 font-medium">
              <Switch
                aria-label={name}
                checked={open}
                onCheckedChange={(next) => change(day, { open: next })}
              />
              {name}
            </label>
            {open ? (
              <div className="flex min-w-60 flex-1 items-center gap-2">
                <SelectInput
                  aria-label={t("from", { day: name })}
                  options={times}
                  value={String(from)}
                  onChange={(next) => change(day, { from: Number(next) })}
                />
                <span aria-hidden="true">–</span>
                <SelectInput
                  aria-label={t("to", { day: name })}
                  options={times}
                  value={String(to)}
                  onChange={(next) => change(day, { to: Number(next) })}
                />
              </div>
            ) : (
              <span className="text-muted-foreground">{t("closed")}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
