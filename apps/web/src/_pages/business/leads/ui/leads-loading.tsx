import { useTranslations } from "next-intl"

import { ListSkeleton } from "@/shared/list"

export const LeadsLoading = () => (
  <ListSkeleton title={useTranslations("leads")("title")} />
)
