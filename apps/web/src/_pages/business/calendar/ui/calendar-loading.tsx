import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import { PageHeader } from "@serdeo/ui/patterns/page-header"

export const CalendarLoading = () => (
  <>
    <PageHeader title={useTranslations("calendar")("title")} />
    <Skeleton className="h-9 w-72" />
    <Card className="h-150" />
  </>
)
