"use client"

import { plans } from "@serdeo/contracts/platform"
import { type CountryPrice } from "@serdeo/contracts/pricing"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Card } from "@serdeo/ui/components/card"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { toast } from "@serdeo/ui/components/toast"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import {
  aboveRowLink,
  DataTable,
  rowLink,
  type Column,
} from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { FormSkeleton, LoadError } from "@/shared/ui"
import { pricesQuery, retryPrices } from "../api/billing"
import { BillingHeader } from "./billing-header"
import { PriceForm } from "./price-form"

export function Prices() {
  const t = useTranslations("admin.billing")
  const tPlan = useTranslations("platform.plan")
  const can = useCan()("platform.billing.manage")
  const format = useFormat()
  const cache = useQueryClient()
  const prices = useQuery(pricesQuery)
  const [open, setOpen] = useState<CountryPrice>()

  const retry = useAction({
    mutationFn: retryPrices,
    onSuccess: () => {
      toast.success({ title: t("retried") })
      return cache.invalidateQueries({ queryKey: pricesQuery.queryKey })
    },
  })

  const country = (row: CountryPrice) => (
    <button
      type="button"
      disabled={!can}
      onClick={() => setOpen(row)}
      className={rowLink}
    >
      {format.country(row.id)}
    </button>
  )
  const status = ({ id, sync }: CountryPrice) => (
    <span className="flex flex-wrap items-center gap-2 max-md:flex-col max-md:items-end">
      <StatusBadge tone={sync === "live" ? "green" : "red"}>
        {t(`sync.${sync}`)}
      </StatusBadge>
      {sync === "failed" && can && (
        <ActionButton
          variant="outline"
          size="sm"
          className={aboveRowLink}
          pending={retry.isPending && retry.variables === id}
          onClick={() => retry.mutate(id)}
        >
          {t("retry")}
        </ActionButton>
      )}
    </span>
  )

  const columns: Column<CountryPrice>[] = [
    { id: "country", header: t("country"), cell: country },
    ...plans.map((plan) => ({
      id: plan,
      header: tPlan(plan),
      align: "end" as const,
      cell: (row: CountryPrice) => (
        <span className="tabular-nums">
          {format.money(row[plan], row.currency)}
        </span>
      ),
    })),
    {
      id: "yearly",
      header: t("yearly"),
      align: "end",
      wide: true,
      cell: ({ yearlyDiscount }) => format.percent(yearlyDiscount * 100),
    },
    {
      id: "trial",
      header: t("trial"),
      wide: true,
      cell: ({ trialDays }) => t("days", { count: trialDays }),
    },
    { id: "status", header: t("status"), cell: status },
  ]

  return (
    <>
      <BillingHeader />
      {prices.data ? (
        <Card className="gap-0 overflow-hidden py-0 max-md:-mx-4 max-md:rounded-none max-md:ring-0">
          <DataTable
            rows={prices.data}
            columns={columns}
            rowId={({ id }) => id}
            card={(row) => (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {country(row)}
                  <p className="text-[0.8125rem] text-muted-foreground">
                    <Dots
                      items={plans.map((plan) =>
                        format.money(row[plan], row.currency),
                      )}
                    />
                  </p>
                </div>
                {status(row)}
              </div>
            )}
          />
        </Card>
      ) : prices.isError ? (
        <LoadError query={prices} />
      ) : (
        <FormSkeleton />
      )}
      <Dialog open={!!open} onOpenChange={() => setOpen(undefined)}>
        <DialogContent className="sm:max-w-lg">
          {open && <PriceForm price={open} onDone={() => setOpen(undefined)} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
