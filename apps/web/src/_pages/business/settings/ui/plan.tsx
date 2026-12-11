"use client"

import { cn } from "cn"
import { planIds, type Settings } from "@serdeo/contracts/settings"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Card } from "@serdeo/ui/components/card"
import { toast } from "@serdeo/ui/components/toast"
import { ConfirmDialog } from "@serdeo/ui/patterns/confirm-dialog"
import { Meter } from "@serdeo/ui/patterns/meter"
import { Section } from "@serdeo/ui/patterns/section"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { changeSettings, useStoreSettings } from "../api/settings"

export function Plan({ settings: { plan } }: { settings: Settings }) {
  const t = useTranslations("settings.plan")
  const can = useCan()
  const format = useFormat()
  const router = useRouter()
  const store = useStoreSettings()
  const [next, setNext] = useState<(typeof planIds)[number]>()
  const priceOf = (id: (typeof planIds)[number]) =>
    format.money(plan.prices[id], plan.currency)

  const { mutateAsync } = useAction({
    mutationFn: (id: string) => changeSettings("plan", { plan: id }),
    onSuccess: (updated) => {
      store(updated)
      // Other parts of the app open or close with it
      router.refresh()
      toast.success({
        title: t("changed", { plan: t(`${updated.plan.current}.name`) }),
      })
    },
  })

  return (
    <>
      <Section title={t("usage")}>
        <div className="flex flex-col gap-5">
          {plan.usage.map(({ id, used, limit }) => (
            <Meter
              key={id}
              label={t(`usageOf.${id}`)}
              value={used}
              max={limit}
              note={t("usedOf", { used, limit })}
            />
          ))}
          <p className="text-[0.8125rem] text-muted-foreground">
            {t("renews", { date: format.date(plan.renews) })}
          </p>
        </div>
      </Section>

      <ul className="grid gap-4 md:grid-cols-3">
        {planIds.map((id) => {
          const current = id === plan.current
          return (
            <li key={id}>
              <Card
                className={cn(
                  "h-full gap-3 p-5",
                  current && "ring-2 ring-primary",
                )}
              >
                <p className="flex items-center justify-between gap-2 font-semibold">
                  {t(`${id}.name`)}
                  {current && (
                    <StatusBadge tone="green">{t("current")}</StatusBadge>
                  )}
                </p>
                <p>
                  <span className="text-2xl font-semibold tabular-nums">
                    {priceOf(id)}
                  </span>{" "}
                  <span className="text-muted-foreground">{t("perMonth")}</span>
                </p>
                <p className="flex-1 text-muted-foreground">
                  {t(`${id}.text`)}
                </p>
                {!current && (
                  <Button
                    variant="outline"
                    disabled={!can("settings.manage")}
                    onClick={() => setNext(id)}
                  >
                    {t("choose", { plan: t(`${id}.name`) })}
                  </Button>
                )}
              </Card>
            </li>
          )
        })}
      </ul>
      <ConfirmDialog
        open={!!next}
        onOpenChange={(open) => !open && setNext(undefined)}
        title={t("changeTitle", { plan: t(`${next ?? "pro"}.name`) })}
        description={t("changeText", {
          price: priceOf(next ?? "pro"),
          date: format.date(plan.renews),
        })}
        confirmLabel={t("change")}
        onConfirm={() => mutateAsync(next ?? plan.current)}
      />
    </>
  )
}
