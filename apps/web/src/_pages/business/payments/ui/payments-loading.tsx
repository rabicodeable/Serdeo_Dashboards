import { useTranslations } from "next-intl"

import { ListSkeleton } from "@/shared/list"

export const PaymentsLoading = () => (
  <ListSkeleton title={useTranslations("billing.payments")("title")} />
)
