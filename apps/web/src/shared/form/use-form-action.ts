"use client"

import { useTranslations } from "next-intl"
import {
  type FieldPath,
  type FieldValues,
  type UseFormReturn,
} from "react-hook-form"

import { type ErrorCode } from "@serdeo/contracts/error"
import { errorCode, useAction } from "@/shared/api"

/**
 * Sends a checked form. A problem the API finds is shown inside the form:
 * under its field when `fields` names one, otherwise above the button.
 */
export function useFormAction<Input extends FieldValues, Output, Result>(
  form: UseFormReturn<Input, unknown, Output>,
  {
    send,
    onSuccess,
    fields = {},
  }: {
    send: (values: Output) => Promise<Result>
    onSuccess: (result: Result, values: Output) => void
    fields?: Partial<Record<ErrorCode, FieldPath<Input>>>
  },
) {
  const t = useTranslations("errors")

  const { mutate, isPending } = useAction<Result, Output>({
    mutationFn: send,
    onSuccess,
    onError: (error) => {
      const code = errorCode(error)
      const field = fields[code]
      const message = `${t(`${code}.title`)}. ${t(`${code}.help`)}`
      form.setError(
        field ?? "root",
        { message },
        { shouldFocus: Boolean(field) },
      )
    },
  })

  return {
    pending: isPending,
    error: form.formState.errors.root?.message,
    submit: (event: React.FormEvent) => {
      event.preventDefault()
      form.clearErrors("root")
      void form.handleSubmit((values) => mutate(values))()
    },
  }
}
