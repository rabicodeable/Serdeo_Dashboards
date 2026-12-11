"use client"

import { resetPasswordInput } from "@serdeo/contracts/auth"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { toast } from "@serdeo/ui/components/toast"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { CodeInput } from "@serdeo/ui/patterns/code-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { PasswordInput } from "@serdeo/ui/patterns/password-input"
import { resetPassword } from "@/entities/account"
import { FormError, useAppForm, useFormAction } from "@/shared/form"
import { routes } from "@/shared/routes"

export function ResetPasswordForm({ demo }: { demo: boolean }) {
  const t = useTranslations("auth")
  const router = useRouter()
  const form = useAppForm(resetPasswordInput, { code: "", password: "" })
  const { submit, pending, error } = useFormAction(form, {
    send: resetPassword,
    fields: { "code-wrong": "code" },
    onSuccess: () => {
      toast.success({
        title: t("reset.done"),
        description: t("reset.doneNote"),
      })
      router.replace(routes.signIn)
    },
  })

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <FormField
        control={form.control}
        name="code"
        label={t("fields.code")}
        description={demo && t("demo.code", { code: "123456" })}
      >
        {(field) => <CodeInput autoFocus {...field} />}
      </FormField>
      <FormField
        control={form.control}
        name="password"
        label={t("fields.newPassword")}
        description={t("fields.passwordHint")}
      >
        {(field) => <PasswordInput autoComplete="new-password" {...field} />}
      </FormField>
      <FormError message={error} />
      <ActionButton type="submit" pending={pending} className="h-11 w-full">
        {t("reset.submit")}
      </ActionButton>
    </form>
  )
}
