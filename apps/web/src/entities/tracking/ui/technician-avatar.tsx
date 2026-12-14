import { type TrackedTechnician } from "@serdeo/contracts/tracking"
import { cn } from "cn"

import { colourOf, initialsOf } from "../model/tracking"

/** Initials in the person's colour. Grey when they share no location. */
export function TechnicianAvatar({
  technician: { id, name, position },
  className,
}: {
  technician: Pick<TrackedTechnician, "id" | "name" | "position">
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: position ? colourOf(id) : undefined }}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full text-[0.8125rem] font-semibold text-white",
        !position && "bg-muted-foreground/60",
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  )
}
