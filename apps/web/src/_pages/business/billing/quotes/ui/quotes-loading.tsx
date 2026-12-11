import { useTranslations } from "next-intl"

import { ListSkeleton } from "@/shared/list"

export const QuotesLoading = () => (
  <ListSkeleton title={useTranslations("billing.quotes")("title")} />
)
