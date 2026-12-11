"use client"

import { useTranslations } from "next-intl"
import { type ReactNode } from "react"

import { routes } from "@/shared/routes"
import { PartsHeader } from "@/shared/ui"

/** Title, the main button and the three parts of marketing. */
export function MarketingHeader({ action }: { action?: ReactNode }) {
  const t = useTranslations("marketing")

  return (
    <PartsHeader
      title={t("title")}
      description={t("text")}
      label={t("parts.label")}
      parts={[
        { value: routes.marketing, label: t("parts.campaigns") },
        { value: routes.promoCodes, label: t("parts.codes") },
        { value: routes.reviews, label: t("parts.reviews") },
      ]}
      action={action}
    />
  )
}
