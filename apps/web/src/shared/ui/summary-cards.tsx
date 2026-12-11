"use client"

import { type ComponentProps } from "react"

import { Skeleton } from "@serdeo/ui/components/skeleton"
import { StatCard, StatGrid } from "@serdeo/ui/patterns/stat-card"
import { useFormat } from "@/shared/format"

type Summary = {
  currency: string
  figures: Record<string, { amount: number; count: number }>
}

/** The four figures above a list. The list works without them, so they fail quietly. */
export function SummaryCards({
  query: { data, isError },
  cards,
}: {
  query: { data?: Summary; isError: boolean }
  cards: {
    id: string
    icon: ComponentProps<typeof StatCard>["icon"]
    label: string
    note: (count: number) => string
  }[]
}) {
  const format = useFormat()
  if (isError) return null

  return (
    <StatGrid>
      {cards.map(({ id, icon, label, note }) => {
        const { amount = 0, count = 0 } = data?.figures[id] ?? {}
        return (
          <StatCard
            key={id}
            icon={icon}
            label={label}
            value={
              data ? (
                format.money(amount, data.currency)
              ) : (
                <Skeleton className="h-7 w-24" />
              )
            }
            note={data ? note(count) : <Skeleton className="h-4 w-16" />}
          />
        )
      })}
    </StatGrid>
  )
}
