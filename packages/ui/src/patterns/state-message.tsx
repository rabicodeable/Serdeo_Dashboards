"use client"

import { cn } from "cn"
import { type ReactNode } from "react"

import { Button } from "@serdeo/ui/components/button"
import { RefreshIcon } from "@serdeo/ui/icons"
import { type Icon } from "../lib/create-icon"
import { useUi } from "./ui-provider"

const tones = {
  default: "bg-accent text-primary",
  neutral: "bg-secondary text-muted-foreground",
  error: "bg-red-soft text-destructive",
  locked: "bg-amber-soft text-amber-ink",
}

/** Fills a card or table that has nothing to show: empty, no results, error, not in plan. */
export const StateMessage = ({
  icon: Glyph,
  tone = "default",
  title,
  description,
  action,
}: {
  icon: Icon
  tone?: keyof typeof tones
  title: ReactNode
  description: ReactNode
  action?: ReactNode
}) => (
  <div className="flex min-h-64 flex-col items-center justify-center gap-1 px-6 py-10 text-center">
    <span
      className={cn(
        "mb-3 grid size-12 place-items-center rounded-2xl",
        tones[tone],
      )}
    >
      <Glyph className="size-6" />
    </span>
    <p className="text-base font-semibold">{title}</p>
    <p className="max-w-[42ch] text-muted-foreground">{description}</p>
    {action && (
      <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div>
    )}
  </div>
)

export function RetryButton({ onClick }: { onClick: () => void }) {
  const { labels } = useUi()

  return (
    <Button variant="outline" onClick={onClick}>
      <RefreshIcon />
      {labels.tryAgain}
    </Button>
  )
}
