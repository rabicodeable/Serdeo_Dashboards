"use client"

import { useTranslations } from "next-intl"

import { ErrorIcon } from "@serdeo/ui/icons"
import { RetryButton, StateMessage } from "@serdeo/ui/patterns/state-message"
import { errorCode } from "@/shared/api"

/** For data that could not be loaded, with a way to try again. */
export function LoadError({
  query: { error, refetch },
}: {
  query: { error: Error | null; refetch: () => unknown }
}) {
  const t = useTranslations("errors")
  const code = errorCode(error)

  return (
    <StateMessage
      icon={ErrorIcon}
      tone="error"
      title={t(`${code}.title`)}
      description={t(`${code}.help`)}
      action={<RetryButton onClick={() => void refetch()} />}
    />
  )
}
