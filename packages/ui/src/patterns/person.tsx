import { cn } from "cn"
import { type ReactNode } from "react"

const colours = [
  "bg-accent text-accent-foreground",
  "bg-violet-soft text-violet-ink",
  "bg-amber-soft text-amber-ink",
]

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()

export const Avatar = ({
  name,
  className,
}: {
  name: string
  className?: string
}) => (
  <span
    aria-hidden="true"
    className={cn(
      "grid size-8 shrink-0 place-items-center rounded-full text-[0.8125rem] font-semibold",
      colours[name.length % colours.length],
      className,
    )}
  >
    {initials(name)}
  </span>
)

export const Person = ({ name, note }: { name: string; note?: ReactNode }) => (
  <span className="flex min-w-0 items-center gap-2.5">
    <Avatar name={name} />
    <span className="min-w-0">
      <span className="block truncate font-medium">{name}</span>
      {note && (
        <span className="block truncate text-[0.8125rem] text-muted-foreground">
          {note}
        </span>
      )}
    </span>
  </span>
)
