"use client"

import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import { MessagePage } from "@serdeo/ui/patterns/message-page"

export function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("common.error")

  return (
    <MessagePage
      title={t("title")}
      description={t("description")}
      action={<Button onClick={reset}>{t("action")}</Button>}
    />
  )
}
