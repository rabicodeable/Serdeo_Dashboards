"use client"

import { type Report } from "@serdeo/contracts/report"
import { useTranslations } from "next-intl"

import { AddIcon, CustomersIcon, RepeatIcon } from "@serdeo/ui/icons"
import { StatCard, StatGrid } from "@serdeo/ui/patterns/stat-card"
import { useFormat } from "@/shared/format"
import { FigureBars } from "./figure-bars"

export function CustomerFigures({
  figures: { newCustomers, activeCustomers, returningCustomers, topCustomers },
  currency,
}: {
  figures: NonNullable<Report["advanced"]>
  currency: string
}) {
  const t = useTranslations("reports")
  const format = useFormat()

  return (
    <>
      <StatGrid>
        <StatCard
          icon={AddIcon}
          label={t("newCustomers")}
          value={format.number(newCustomers)}
          note={t("inPeriod")}
        />
        <StatCard
          icon={CustomersIcon}
          label={t("activeCustomers")}
          value={format.number(activeCustomers)}
          note={t("inPeriod")}
        />
        <StatCard
          icon={RepeatIcon}
          label={t("returningCustomers")}
          value={format.number(returningCustomers)}
          note={t("returningHelp")}
        />
      </StatGrid>
      <FigureBars
        title={t("topCustomers")}
        format={(minor) => format.money(minor, currency)}
        items={topCustomers.map(({ id, name, value }) => ({
          id,
          value,
          label: name,
        }))}
      />
    </>
  )
}
