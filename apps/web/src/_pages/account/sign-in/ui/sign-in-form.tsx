"use client"

import { signInInput } from "@serdeo/contracts/auth"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import { Input } from "@serdeo/ui/components/input"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { PasswordInput } from "@serdeo/ui/patterns/password-input"
import { signIn } from "@/entities/account"
import { FormError, useAppForm, useFormAction } from "@/shared/form"
import { routes, safeNext } from "@/shared/routes"

/** Sample accounts of the demo. They exist only in the sample-data API. */
const demoAccounts = {
  owner: "owner@serdeo.example",
  admin: "admin@serdeo.example",
} as const
const demoPassword = "Serdeo-demo-1"

export function SignInForm({ next, demo }: { next?: string; demo: boolean }) {
  const t = useTranslations("auth")
  const router = useRouter()
  const form = useAppForm(signInInput, { email: "", password: "" })
  const { submit, pending, error } = useFormAction(form, {
    send: signIn,
    onSuccess: (result) => {
      if (result.next === "done") return router.replace(safeNext(next))
      const query = new URLSearchParams({ step: result.next, next: next ?? "" })
      router.push(`${routes.verify}?${query.toString()}`)
    },
  })

  return (
    <form noValidate onSubmit={submit} className="mt-5 flex flex-col gap-5">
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
      >
        {(field) => (
          <PasswordInput autoComplete="current-password" {...field} />
        )}
      </FormField>
      <Link
        href={routes.forgotPassword}
        className="-mt-2 self-start py-1 text-[0.8125rem] font-medium text-primary hover:underline"
      >
        {t("signIn.forgot")}
      </Link>

      <FormError message={error} />
      <ActionButton type="submit" pending={pending} className="h-11 w-full">
        {t("signIn.submit")}
      </ActionButton>

      {demo && (
        <div className="rounded-xl border border-dashed border-input p-3.5">
          <p className="mb-2.5 text-center text-[0.8125rem] text-muted-foreground">
            {t("demo.title")}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(["owner", "admin"] as const).map((account) => (
              <Button
                key={account}
                variant="secondary"
                disabled={pending}
                onClick={(event) => {
                  form.reset({
                    email: demoAccounts[account],
                    password: demoPassword,
                  })
                  submit(event)
                }}
              >
                {t(`demo.${account}`)}
              </Button>
            ))}
          </div>
        </div>
      )}
    </form>
  )
}
