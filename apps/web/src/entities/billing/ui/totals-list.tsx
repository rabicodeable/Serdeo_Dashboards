"use client"

import { documentTotals } from "@serdeo/domain/document"
import { useTranslations } from "next-intl"

import { useFormat } from "@/shared/format"

type Props = {
  lines: Parameters<typeof documentTotals>[0]
  discount: number
  taxRate: number
  deposit?: number
  currency: string
  /** Already received for this invoice. */
  paid?: number
}

/** From subtotal to total, the same on paper, in the editor and for the customer. */
export function TotalsList({
  lines,
  discount,
  taxRate,
  deposit = 0,
  currency,
  paid = 0,
}: Props) {
  const t = useTranslations("billing.paper")
  const format = useFormat()
  const totals = documentTotals(lines, { discount, tax: taxRate, deposit })

  const rows = [
    { label: t("subtotal"), value: totals.subtotal },
    discount > 0 && {
      label: t("discount", { rate: format.percent(discount) }),
      value: -totals.discount,
    },
    {
      label: t("tax", { rate: format.percent(taxRate) }),
      value: totals.tax,
    },
    { label: t("total"), value: totals.total, strong: true },
    deposit > 0 && {
      label: t("deposit", { rate: format.percent(deposit) }),
      value: totals.deposit,
    },
    paid > 0 && { label: t("paid"), value: -paid },
    paid > 0 && {
      label: t("balance"),
      value: totals.total - paid,
      strong: true,
    },
  ]

  return (
    <dl className="flex flex-col gap-2">
      {rows
        .filter((row) => !!row)
        .map(({ label, value, strong }) => (
          <div
            key={label}
            className={
              strong
                ? "flex justify-between gap-6 border-t pt-2 text-base font-semibold"
                : "flex justify-between gap-6"
            }
          >
            <dt className={strong ? undefined : "text-muted-foreground"}>
              {label}
            </dt>
            <dd className="tabular-nums">{format.money(value, currency)}</dd>
          </div>
        ))}
    </dl>
  )
}
