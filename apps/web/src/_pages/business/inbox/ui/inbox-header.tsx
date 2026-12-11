import { useTranslations } from "next-intl"

import { PageHeader } from "@serdeo/ui/patterns/page-header"

export function InboxHeader() {
  const t = useTranslations("inbox")
  return <PageHeader title={t("title")} description={t("text")} />
}
