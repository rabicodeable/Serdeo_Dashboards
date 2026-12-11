import { type ReactNode } from "react"

/** Compares a few things by size. The longest bar is the largest value. */
export function BarList({
  items,
  format,
}: {
  items: { id: string; label: ReactNode; value: number }[]
  format: (value: number) => string
}) {
  const top = Math.max(1, ...items.map(({ value }) => value))

  return (
    <ul className="flex flex-col gap-4">
      {items.map(({ id, label, value }) => (
        <li key={id} className="flex flex-col gap-1.5">
          <span className="flex justify-between gap-3">
            <span className="min-w-0 truncate">{label}</span>
            <span className="shrink-0 font-medium tabular-nums">
              {format(value)}
            </span>
          </span>
          <span aria-hidden="true" className="h-2 rounded-full bg-secondary">
            <span
              className="block h-full rounded-full bg-primary"
              style={{ width: `${(value / top) * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  )
}
