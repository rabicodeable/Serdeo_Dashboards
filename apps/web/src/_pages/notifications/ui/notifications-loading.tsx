import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"

export const NotificationsLoading = () => (
  <div
    aria-hidden="true"
    className="flex max-w-3xl flex-col gap-6 pt-4 md:pt-0"
  >
    <Skeleton className="h-8 w-48" />
    <Card className="h-120" />
  </div>
)
