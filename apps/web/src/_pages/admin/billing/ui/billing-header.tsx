"use client"

import { useTranslations } from "next-intl"
import { type ReactNode } from "react"

import { routes } from "@/shared/routes"
import { PartsHeader } from "@/shared/ui"

export function BillingHeader({ action }: { action?: ReactNode }) {
  const t = useTranslations("admin.billing")

  return (
    <PartsHeader
      title={t("title")}
      description={t("text")}
      label={t("parts.label")}
      parts={[
        { value: routes.platformBilling, label: t("parts.prices") },
        { value: routes.platformPlans, label: t("parts.plans") },
        { value: routes.platformCoupons, label: t("parts.coupons") },
      ]}
      action={action}
    />
  )
}
