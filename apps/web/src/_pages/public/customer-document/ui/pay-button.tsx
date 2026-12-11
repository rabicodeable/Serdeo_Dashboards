"use client"

import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { LockIcon } from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { startCheckout } from "@/entities/billing"
import { useAction } from "@/shared/api"

/** Sends the customer to the payment page of Stripe or Tap. No card details touch this app. */
export function PayButton({ token, label }: { token: string; label: string }) {
  const t = useTranslations("billing.public")
  const { mutate, isPending, isSuccess } = useAction({
    mutationFn: () => startCheckout(token),
    onSuccess: ({ url }) => window.location.assign(url),
  })

  return (
    <Card className="flex-row flex-wrap items-center justify-between gap-3 p-4 print:hidden">
      <p className="text-muted-foreground max-sm:text-center">{t("secure")}</p>
      <ActionButton
        pending={isPending || isSuccess}
        onClick={() => mutate()}
        className="max-sm:w-full"
      >
        <LockIcon />
        {label}
      </ActionButton>
    </Card>
  )
}
