import { useTranslations } from "next-intl"

import { ListSkeleton } from "@/shared/list"

export const InvoicesLoading = () => (
  <ListSkeleton title={useTranslations("billing.invoices")("title")} />
)
