"use client"

import { type BusinessDetails } from "@serdeo/contracts/platform"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { toast } from "@serdeo/ui/components/toast"
import { ConfirmDialog } from "@serdeo/ui/patterns/confirm-dialog"
import { businessQueries, changeBusiness } from "@/entities/business"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"

/** Suspend a business, or bring it back. A reason is always kept. */
export function ChangeBusiness({ business }: { business: BusinessDetails }) {
  const t = useTranslations("platform")
  const can = useCan()
  const format = useFormat()
  const cache = useQueryClient()
  const [open, setOpen] = useState(false)

  const action = business.status === "suspended" ? "reactivate" : "suspend"
  // Keeps the words still while the window closes
  const [shown, setShown] = useState<typeof action>(action)
  const name = format.name(business.name)

  const { mutateAsync } = useAction({
    mutationFn: (reason: string) => changeBusiness(business.id, shown, reason),
    onSuccess: async (updated) => {
      toast.success({ title: t(`${shown}.done`, { name }) })
      await cache.invalidateQueries({ queryKey: businessQueries.all })
      cache.setQueryData(businessQueries.details(business.id).queryKey, updated)
    },
  })

  const finished =
    business.status === "cancelled" || business.status === "ended"
  if (!can("platform.business.manage") || finished) return null

  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setShown(action)
          setOpen(true)
        }}
      >
        {t(`${action}.action`)}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t(`${shown}.title`, { name })}
        description={t(`${shown}.text`)}
        confirmLabel={t(`${shown}.action`)}
        reasonLabel={t(`${shown}.reason`)}
        destructive={shown === "suspend"}
        onConfirm={mutateAsync}
      />
    </>
  )
}
