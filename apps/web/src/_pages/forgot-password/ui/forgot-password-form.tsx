"use client"

import { forgotPasswordInput } from "@serdeo/contracts/auth"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { Input } from "@serdeo/ui/components/input"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { forgotPassword } from "@/entities/account"
import { FormError, useAppForm, useFormAction } from "@/shared/form"
import { routes } from "@/shared/routes"

export function ForgotPasswordForm() {
  const t = useTranslations("auth")
  const router = useRouter()
  const form = useAppForm(forgotPasswordInput, { email: "" })
  const { submit, pending, error } = useFormAction(form, {
    send: forgotPassword,
    onSuccess: () => router.push(routes.resetPassword),
  })

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <FormField control={form.control} name="email" label={t("fields.email")}>
        {(field) => (
          <Input
            type="email"
            inputMode="email"
            autoComplete="username"
            dir="ltr"
            {...field}
          />
        )}
      </FormField>
      <FormError message={error} />
      <ActionButton type="submit" pending={pending} className="h-11 w-full">
        {t("forgot.submit")}
      </ActionButton>
    </form>
  )
}
