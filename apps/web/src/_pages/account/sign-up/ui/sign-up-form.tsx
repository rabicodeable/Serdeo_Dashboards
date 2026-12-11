"use client"

import { signUpInput } from "@serdeo/contracts/auth"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { Input } from "@serdeo/ui/components/input"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { PasswordInput } from "@serdeo/ui/patterns/password-input"
import { signUp } from "@/entities/account"
import { FormError, useAppForm, useFormAction } from "@/shared/form"
import { routes } from "@/shared/routes"

export function SignUpForm() {
  const t = useTranslations("auth")
  const router = useRouter()
  const form = useAppForm(signUpInput, {
    name: "",
    business: "",
    email: "",
    password: "",
  })
  const { submit, pending, error } = useFormAction(form, {
    send: signUp,
    fields: { "email-taken": "email" },
    onSuccess: ({ next }) =>
      router.push(`${routes.verify}?step=${next}&next=${routes.setup}`),
  })

  return (
    <form noValidate onSubmit={submit} className="mt-5 flex flex-col gap-5">
      <FormField control={form.control} name="name" label={t("fields.name")}>
        {(field) => <Input autoComplete="name" {...field} />}
      </FormField>
      <FormField
        control={form.control}
        name="business"
        label={t("fields.business")}
      >
        {(field) => <Input autoComplete="organization" {...field} />}
      </FormField>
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
      <FormField
        control={form.control}
        name="password"
        label={t("fields.password")}
        description={t("fields.passwordHint")}
      >
        {(field) => <PasswordInput autoComplete="new-password" {...field} />}
      </FormField>
      <FormError message={error} />
      <ActionButton type="submit" pending={pending} className="h-11 w-full">
        {t("signUp.submit")}
      </ActionButton>
    </form>
  )
}
