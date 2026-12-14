"use client"

import { useTranslations } from "next-intl"
import { z } from "zod"

import { ShowIcon } from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { api, useAction } from "@/shared/api"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

/** Always in sight while Serdeo staff look at a business. */
export function ViewingBar({
  id,
  name,
  until,
}: {
  id: string
  name: string
  until: string
}) {
  const t = useTranslations("shell.viewing")
  const format = useFormat()
  const { mutate, isPending, isSuccess } = useAction({
    mutationFn: () => api(z.object({}), "/auth/stop-viewing", { body: {} }),
    onSuccess: () => window.location.assign(routes.business(id)),
  })

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 bg-violet-soft px-4 py-2 text-violet-ink md:px-8">
      <ShowIcon className="shrink-0" />
      <p className="min-w-0 flex-1 basis-52">
        <span className="font-semibold">{t("title", { name })}</span>{" "}
        {t("text", { time: format.moment(until) })}
      </p>
      <ActionButton
        variant="outline"
        pending={isPending || isSuccess}
        onClick={() => mutate()}
      >
        {t("stop")}
      </ActionButton>
    </div>
  )
}
