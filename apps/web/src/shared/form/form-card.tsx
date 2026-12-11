"use client"

import { useTranslations } from "next-intl"
import { type ReactNode } from "react"
import {
  type Control,
  type DefaultValues,
  type FieldValues,
} from "react-hook-form"
import { type z } from "zod"

import { Card, CardContent, CardFooter } from "@serdeo/ui/components/card"
import { toast } from "@serdeo/ui/components/toast"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { FormError } from "./form-error"
import { useAppForm } from "./use-app-form"
import { useFormAction } from "./use-form-action"
import { useUnsavedWarning } from "./use-unsaved-warning"

/** One card with fields and a Save button. A settings page only names its fields. */
export function FormCard<Input extends FieldValues, Output, Result>({
  schema,
  values,
  disabled,
  send,
  onSaved,
  children,
}: {
  schema: z.ZodType<Output, Input>
  values: DefaultValues<Input>
  disabled?: boolean
  send: (values: Output) => Promise<Result>
  onSaved: (result: Result) => void
  children: (control: Control<Input, unknown, Output>) => ReactNode
}) {
  const t = useTranslations("common")
  const form = useAppForm(schema, values)
  useUnsavedWarning(form.formState.isDirty)

  const { submit, pending, error } = useFormAction(form, {
    send,
    onSuccess: (result) => {
      onSaved(result)
      form.reset(form.getValues())
      toast.success({ title: t("changesSaved") })
    },
  })

  return (
    <form noValidate onSubmit={submit}>
      <Card className="pb-0">
        <CardContent className="flex flex-col gap-5">
          {children(form.control)}
          <FormError message={error} />
        </CardContent>
        <CardFooter className="justify-end">
          <ActionButton type="submit" pending={pending} disabled={disabled}>
            {t("saveChanges")}
          </ActionButton>
        </CardFooter>
      </Card>
    </form>
  )
}
