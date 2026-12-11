import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"

/** The shape of a page with one form. */
export const FormSkeleton = () => (
  <div
    aria-hidden="true"
    className="flex max-w-3xl flex-col gap-6 pt-4 md:pt-0"
  >
    <Skeleton className="h-8 w-48" />
    <Card className="h-100" />
  </div>
)
