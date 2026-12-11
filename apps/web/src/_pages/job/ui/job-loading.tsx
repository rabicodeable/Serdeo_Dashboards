import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"

export const JobLoading = () => (
  <div aria-hidden="true" className="flex flex-col gap-4 pt-4 md:gap-6 md:pt-0">
    <Skeleton className="h-8 w-48" />
    <Skeleton className="h-28 rounded-xl" />
    <div className="grid gap-4 md:gap-6 lg:grid-cols-3">
      <Card className="h-96 lg:col-span-2" />
      <Card className="h-96" />
    </div>
  </div>
)
