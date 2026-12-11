"use client"

import { verifyInput } from "@serdeo/contracts/auth"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { toast } from "@serdeo/ui/components/toast"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { CodeInput } from "@serdeo/ui/patterns/code-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { resendCode, verifyCode } from "@/entities/account"
import { useAction } from "@/shared/api"
import { FormError, useAppForm, useFormAction } from "@/shared/form"
import { safeNext } from "@/shared/routes"

export function VerifyForm({
  next,
  byEmail,
  demo,
}: {
  next?: string
  byEmail: boolean
  demo: boolean
}) {
  const t = useTranslations("auth")
  const router = useRouter()
  const form = useAppForm(verifyInput, { code: "" })
  const { submit, pending, error } = useFormAction(form, {
    send: verifyCode,
    fields: { "code-wrong": "code" },
    onSuccess: () => router.replace(safeNext(next)),
  })
  const resend = useAction({
    mutationFn: resendCode,
    onSuccess: () => toast.success({ title: t("verify.resent") }),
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
      <FormError message={error} />
      <ActionButton type="submit" pending={pending} className="h-11 w-full">
        {t("verify.submit")}
      </ActionButton>
      {byEmail && (
        <ActionButton
          variant="link"
          pending={resend.isPending}
          onClick={() => resend.mutate()}
        >
          {t("verify.resend")}
        </ActionButton>
      )}
    </form>
  )
}
