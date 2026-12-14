import { cn } from "cn"

/** A small number on a menu entry or an icon. More than 99 shows as 99+. */
export function CountBadge({
  count,
  label,
  className,
}: {
  count: number
  /** Read by screen readers instead of the bare number, for example "3 unread". */
  label: string
  className?: string
}) {
  if (count < 1) return null
  return (
    <span
      className={cn(
        "inline-grid h-5 min-w-5 place-items-center rounded-full bg-destructive px-1.5 text-[0.6875rem] leading-none font-semibold text-destructive-foreground tabular-nums",
        className,
      )}
    >
      <span aria-hidden="true">{count > 99 ? "99+" : count}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
