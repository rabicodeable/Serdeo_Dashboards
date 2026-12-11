"use client"

import { useMutation, type UseMutationOptions } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { toast } from "@serdeo/ui/components/toast"
import { errorCode } from "./client"

/**
 * A change on the server. A failure is always shown: as a message by default,
 * or by the caller when it gives its own onError.
 */
export function useAction<Output, Input = void, Context = unknown>(
  options: UseMutationOptions<Output, Error, Input, Context>,
) {
  const t = useTranslations("errors")

  return useMutation({
    onError: (error) => {
      const code = errorCode(error)
      toast.error({ title: t(`${code}.title`), description: t(`${code}.help`) })
    },
    ...options,
  })
}
