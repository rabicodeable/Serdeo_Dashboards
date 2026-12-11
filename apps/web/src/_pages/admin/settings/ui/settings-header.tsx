"use client"

import { useTranslations } from "next-intl"
import { type ReactNode } from "react"

import { routes } from "@/shared/routes"
import { PartsHeader } from "@/shared/ui"

export function SettingsHeader({ action }: { action?: ReactNode }) {
  const t = useTranslations("admin.settings")

  return (
    <PartsHeader
      title={t("title")}
      description={t("text")}
      label={t("parts.label")}
      parts={[
        { value: routes.platformSettings, label: t("parts.rules") },
        { value: routes.platformStaff, label: t("parts.staff") },
        { value: routes.platformAudit, label: t("parts.audit") },
      ]}
      action={action}
    />
  )
}
