import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"

export const SetupLoading = () => (
  <div aria-hidden="true" className="flex flex-col gap-6 pt-2">
    <Skeleton className="h-8 w-full" />
    <Card className="h-110" />
  </div>
)
