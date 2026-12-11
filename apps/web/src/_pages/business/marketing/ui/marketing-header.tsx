"use client"

import { usePathname, useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { type ReactNode } from "react"

import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Segmented } from "@serdeo/ui/patterns/segmented"
import { routes } from "@/shared/routes"

const parts = {
  campaigns: routes.marketing,
  codes: routes.promoCodes,
  reviews: routes.reviews,
} as const

const names = Object.keys(parts) as (keyof typeof parts)[]

/** Title, the main button and the three parts of marketing. */
export function MarketingHeader({ action }: { action?: ReactNode }) {
  const t = useTranslations("marketing")
  const router = useRouter()
  const path = usePathname()

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("text")}
        actions={action && <div className="max-md:hidden">{action}</div>}
      />
      <Segmented
        label={t("parts.label")}
        options={names.map((value) => ({ value, label: t(`parts.${value}`) }))}
        value={names.find((name) => parts[name] === path) ?? "campaigns"}
        onChange={(name) => router.push(parts[name])}
      />
      {action && <FloatingAction>{action}</FloatingAction>}
    </>
  )
}
