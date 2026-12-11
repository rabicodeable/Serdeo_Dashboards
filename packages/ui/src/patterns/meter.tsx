/** How much of a limit is used. */
export const Meter = ({
  label,
  value,
  max,
  note,
}: {
  label: string
  value: number
  max: number
  note: string
}) => (
  <div className="flex flex-col gap-1.5">
    <p className="flex justify-between gap-3">
      <span className="font-medium">{label}</span>
      <span className="text-muted-foreground tabular-nums">{note}</span>
    </p>
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={note}
      className="h-2 overflow-hidden rounded-full bg-secondary"
    >
      <div
        className="h-full rounded-full bg-primary"
        style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }}
      />
    </div>
  </div>
)
