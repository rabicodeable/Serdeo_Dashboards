import { useTranslations } from "next-intl"

import { ListSkeleton } from "@/shared/list"

export const ServicesLoading = () => (
  <ListSkeleton title={useTranslations("services")("title")} />
)
