import { type ComponentProps } from "react"

import { Skeleton } from "@serdeo/ui/components/skeleton"
import { StatCard, StatGrid } from "@serdeo/ui/patterns/stat-card"

/** A row of numbers above a page. A number that is still on its way shows as a grey bar. */
export const FigureCards = ({
  items,
}: {
  items: ComponentProps<typeof StatCard>[]
}) => (
  <StatGrid>
    {items.map((item) => (
      <StatCard
        key={item.label}
        {...item}
        value={item.value ?? <Skeleton className="h-7 w-20" />}
      />
    ))}
  </StatGrid>
)
