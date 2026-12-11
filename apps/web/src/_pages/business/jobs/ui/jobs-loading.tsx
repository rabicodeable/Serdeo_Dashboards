import { useTranslations } from "next-intl"

import { ListSkeleton } from "@/shared/list"

export const JobsLoading = () => (
  <ListSkeleton title={useTranslations("jobs")("title")} />
)
