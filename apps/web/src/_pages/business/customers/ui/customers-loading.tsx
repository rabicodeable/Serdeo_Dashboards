import { useTranslations } from "next-intl"

import { ListSkeleton } from "@/shared/list"

export const CustomersLoading = () => (
  <ListSkeleton title={useTranslations("customers")("title")} />
)
