"use client"

import { couponViews, type Coupon } from "@serdeo/contracts/pricing"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { Switch } from "@serdeo/ui/components/switch"
import { AddIcon, MarketingIcon } from "@serdeo/ui/icons"
import {
  aboveRowLink,
  rowLink,
  type Column,
} from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { switchRecord, useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { couponsQuery } from "../api/billing"
import { couponParams } from "../model/params"
import { BillingHeader } from "./billing-header"
import { CouponForm } from "./coupon-form"

export function Coupons() {
  const t = useTranslations("admin.coupons")
  const can = useCan()("platform.billing.manage")
  const format = useFormat()
  const cache = useQueryClient()
  const [state, change] = useListState(couponParams)
  const coupons = useQuery(couponsQuery(state))
  const [open, setOpen] = useState<Coupon | "new">()
  const close = () => setOpen(undefined)

  const active = useAction({
    mutationFn: ({ id, active }: Coupon) =>
      switchRecord("platform/coupons", id, "active", !active),
    onSuccess: () =>
      cache.invalidateQueries({ queryKey: ["platform/coupons"] }),
  })

  const create = can && (
    <Button onClick={() => setOpen("new")}>
      <AddIcon className="size-5" />
      {t("new")}
    </Button>
  )
  const code = (coupon: Coupon) => (
    <button
      type="button"
      disabled={!can}
      onClick={() => setOpen(coupon)}
      className={rowLink}
    >
      <bdi>{coupon.code}</bdi>
    </button>
  )
  const discount = ({ percent, months }: Coupon) => (
    <Dots
      items={[format.percent(percent * 100), t("monthsOf", { count: months })]}
    />
  )
  const uses = ({ uses: used, maxUses }: Coupon) =>
    maxUses ? t("usedOf", { used, max: maxUses }) : format.number(used)
  const toggle = (coupon: Coupon) => (
    <Switch
      aria-label={t("activeFor", { code: coupon.code })}
      checked={coupon.active}
      disabled={!can}
      onCheckedChange={() => active.mutate(coupon)}
      className={aboveRowLink}
    />
  )

  const columns: Column<Coupon>[] = [
    { id: "code", header: t("code"), sortable: true, cell: code },
    { id: "discount", header: t("discount"), cell: discount },
    {
      id: "until",
      header: t("until"),
      sortable: true,
      cell: ({ until }) => format.date(until),
    },
    { id: "uses", header: t("uses"), sortable: true, cell: uses },
    { id: "active", header: t("active"), cell: toggle },
  ]

  return (
    <>
      <BillingHeader action={create} />
      <ListView
        query={coupons}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: couponViews.map((view) => ({
            value: view,
            label: t(`views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        columns={columns}
        rowId={({ id }) => id}
        card={(coupon) => (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              {code(coupon)}
              <p className="text-[0.8125rem] text-muted-foreground">
                {discount(coupon)}
              </p>
            </div>
            {toggle(coupon)}
          </div>
        )}
        empty={
          <StateMessage
            icon={MarketingIcon}
            title={t("empty")}
            description={t("emptyHelp")}
            action={create}
          />
        }
      />
      <Dialog open={!!open} onOpenChange={close}>
        <DialogContent className="sm:max-w-lg">
          {open && (
            <CouponForm
              coupon={open === "new" ? undefined : open}
              onDone={close}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
