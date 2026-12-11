"use client"

import { promoViews, type PromoCode } from "@serdeo/contracts/marketing"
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
import { promoCodesQuery } from "../api/marketing"
import { promoParams } from "../model/params"
import { MarketingHeader } from "./marketing-header"
import { PromoCodeForm } from "./promo-code-form"

export function PromoCodes() {
  const t = useTranslations("marketing")
  const can = useCan()("marketing.manage")
  const format = useFormat()
  const cache = useQueryClient()
  const [state, change] = useListState(promoParams)
  const codes = useQuery(promoCodesQuery(state))
  const [open, setOpen] = useState<PromoCode | "new">()
  const close = () => setOpen(undefined)

  const active = useAction({
    mutationFn: ({ id, active }: PromoCode) =>
      switchRecord("promo-codes", id, "active", !active),
    onSuccess: () => cache.invalidateQueries({ queryKey: ["promo-codes"] }),
  })

  const create = can && (
    <Button onClick={() => setOpen("new")}>
      <AddIcon className="size-5" />
      {t("promo.new")}
    </Button>
  )
  const name = (promo: PromoCode) => (
    <button
      type="button"
      disabled={!can}
      onClick={() => setOpen(promo)}
      className={rowLink}
    >
      <bdi>{promo.code}</bdi>
    </button>
  )
  const value = ({ type, value: size, currency }: PromoCode) =>
    type === "percent" ? format.percent(size) : format.money(size, currency)
  const uses = ({ uses: used, maxUses }: PromoCode) =>
    maxUses ? t("promo.usedOf", { used, max: maxUses }) : format.number(used)
  const toggle = (promo: PromoCode) => (
    <Switch
      aria-label={t("promo.activeFor", { code: promo.code })}
      checked={promo.active}
      disabled={!can}
      onCheckedChange={() => active.mutate(promo)}
      className={aboveRowLink}
    />
  )

  const columns: Column<PromoCode>[] = [
    { id: "code", header: t("promo.code"), sortable: true, cell: name },
    { id: "value", header: t("promo.value"), cell: value },
    {
      id: "until",
      header: t("promo.until"),
      sortable: true,
      cell: ({ until }) => format.date(until),
    },
    { id: "uses", header: t("promo.uses"), sortable: true, cell: uses },
    { id: "active", header: t("promo.active"), cell: toggle },
  ]

  return (
    <>
      <MarketingHeader action={create} />
      <ListView
        query={codes}
        state={state}
        onChange={change}
        views={{
          label: t("promo.views.label"),
          options: promoViews.map((view) => ({
            value: view,
            label: t(`promo.views.${view}`),
          })),
        }}
        searchPlaceholder={t("promo.search")}
        columns={columns}
        rowId={({ id }) => id}
        card={(promo) => (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              {name(promo)}
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots items={[value(promo), format.date(promo.until)]} />
              </p>
            </div>
            {toggle(promo)}
          </div>
        )}
        empty={
          <StateMessage
            icon={MarketingIcon}
            title={t("promo.empty")}
            description={t("promo.emptyHelp")}
            action={create}
          />
        }
      />
      <Dialog open={!!open} onOpenChange={(next) => !next && close()}>
        <DialogContent className="sm:max-w-lg">
          {open && (
            <PromoCodeForm
              promo={open === "new" ? undefined : open}
              onDone={close}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
