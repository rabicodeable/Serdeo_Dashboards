import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import { PageHeader } from "@serdeo/ui/patterns/page-header"

export const TrackingLoading = () => (
  <div className="flex flex-col gap-4">
    <PageHeader title={useTranslations("tracking")("title")} />
    <TrackingSkeleton />
  </div>
)

export const TrackingSkeleton = () => (
  <div
    aria-hidden="true"
    className="grid gap-4 lg:grid-cols-[22rem_1fr] lg:gap-6"
  >
    <Skeleton className="h-[50dvh] rounded-xl lg:order-last lg:h-[calc(100dvh-14rem)]" />
    <Card className="gap-0 p-0">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="flex gap-3 border-b p-4 last:border-0">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
      ))}
    </Card>
  </div>
)
