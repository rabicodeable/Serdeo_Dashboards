"use client"

import { connectionNames, type Settings } from "@serdeo/contracts/settings"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Card } from "@serdeo/ui/components/card"
import { toast } from "@serdeo/ui/components/toast"
import { PaymentIcon, WhatsAppIcon } from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { ConfirmDialog } from "@serdeo/ui/patterns/confirm-dialog"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { changeSettings, useStoreSettings } from "../api/settings"

type Name = (typeof connectionNames)[number]

const icons = { card: PaymentIcon, whatsapp: WhatsAppIcon }

export function Connections({ settings }: { settings: Settings }) {
  const t = useTranslations("settings.connections")
  const can = useCan()
  const store = useStoreSettings()
  const [closing, setClosing] = useState<Name>()

  const { mutate, mutateAsync, isPending, variables } = useAction({
    mutationFn: ({ name, connected }: { name: Name; connected: boolean }) =>
      changeSettings(`connections/${name}`, { connected }),
    onSuccess: (updated, { name, connected }) => {
      store(updated)
      toast.success({
        title: t(connected ? "connected" : "disconnected", {
          name: t(`${name}.name`),
        }),
      })
    },
  })

  return (
    <>
      {connectionNames.map((name) => {
        const Glyph = icons[name]
        const on = settings.connections[name]
        return (
          <Card
            key={name}
            className="flex-row flex-wrap items-center gap-4 p-5"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
              <Glyph className="size-6" />
            </span>
            <div className="min-w-0 flex-1 basis-60">
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                {t(`${name}.name`)}
                <StatusBadge tone={on ? "green" : "neutral"}>
                  {t(on ? "on" : "off")}
                </StatusBadge>
              </p>
              <p className="text-[0.8125rem] text-muted-foreground">
                {t(`${name}.text`)}
              </p>
            </div>
            <ActionButton
              variant={on ? "outline" : "default"}
              disabled={!can("settings.manage")}
              pending={isPending && variables.name === name}
              onClick={() =>
                on ? setClosing(name) : mutate({ name, connected: true })
              }
            >
              {t(on ? "disconnect" : "connect")}
            </ActionButton>
          </Card>
        )
      })}
      <ConfirmDialog
        open={!!closing}
        onOpenChange={(next) => !next && setClosing(undefined)}
        title={t("disconnectTitle", {
          name: t(`${closing ?? "card"}.name`),
        })}
        description={t(`${closing ?? "card"}.off`)}
        confirmLabel={t("disconnect")}
        destructive
        onConfirm={() =>
          mutateAsync({ name: closing ?? "card", connected: false })
        }
      />
    </>
  )
}
