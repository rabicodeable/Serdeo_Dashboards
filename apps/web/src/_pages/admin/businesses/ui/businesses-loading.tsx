import { useTranslations } from "next-intl"

import { ListSkeleton } from "@/shared/list"

export const BusinessesLoading = () => (
  <ListSkeleton title={useTranslations("platform.businesses")("title")} />
)
