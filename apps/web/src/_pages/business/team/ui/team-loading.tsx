import { useTranslations } from "next-intl"

import { ListSkeleton } from "@/shared/list"

export const TeamLoading = () => (
  <ListSkeleton title={useTranslations("team")("title")} />
)
