import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"

/** The shape of a quote or invoice while it loads. */
export const PaperSkeleton = () => (
  <div aria-hidden="true" className="flex flex-col gap-4 pt-4 md:gap-6 md:pt-0">
    <Skeleton className="h-8 w-48" />
    <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-3">
      <Card className="h-150 lg:col-span-2" />
      <Card className="h-72" />
    </div>
  </div>
)
