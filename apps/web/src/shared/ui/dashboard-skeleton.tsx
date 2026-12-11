import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import { StatGrid } from "@serdeo/ui/patterns/stat-card"

/** The shape of both home pages while they load. */
export const DashboardSkeleton = () => (
  <div aria-hidden="true" className="flex flex-col gap-4 pt-4 md:gap-6 md:pt-0">
    <Skeleton className="h-8 w-48" />
    <StatGrid>
      {Array.from({ length: 4 }, (_, index) => (
        <Card key={index} className="h-29" />
      ))}
    </StatGrid>
    <div className="grid gap-4 md:gap-6 lg:grid-cols-3">
      <Card className="h-90 lg:col-span-2" />
      <Card className="h-90" />
    </div>
  </div>
)
