import { cn } from "cn"
import { type ReactNode } from "react"

import { Card, CardContent } from "@serdeo/ui/components/card"
import { type Icon } from "../lib/create-icon"

/** One number. Two in a row on phones, four on wide screens. */
export const StatCard = ({
  icon: Glyph,
  label,
  value,
  note,
  trend,
}: {
  icon: Icon
  label: string
  value: ReactNode
  note?: ReactNode
  /** Colours the note. Leave out when more is neither good nor bad. */
  trend?: "good" | "bad"
}) => (
  <Card className="relative py-0 transition-shadow has-[a:hover]:shadow-md">
    <CardContent className="flex flex-col gap-1 p-4 md:p-5">
      <span className="flex items-center justify-between gap-2 text-muted-foreground">
        <span className="line-clamp-2">{label}</span>
        <Glyph className="size-5 text-primary" />
      </span>
      <span className="text-xl leading-tight font-semibold tracking-tight tabular-nums md:text-2xl rtl:tracking-normal">
        {value}
      </span>
      {note && (
        <span
          className={cn(
            "truncate text-[0.8125rem] text-muted-foreground",
            trend === "good" && "text-[#11663c]",
            trend === "bad" && "text-destructive",
          )}
        >
          {note}
        </span>
      )}
    </CardContent>
  </Card>
)

export const StatGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
    {children}
  </div>
)
