"use client"

import { passwordInput, type Settings } from "@serdeo/contracts/settings"
import { useTranslations } from "next-intl"

import { toast } from "@serdeo/ui/components/toast"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { Dots } from "@serdeo/ui/patterns/dots"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { PasswordInput } from "@serdeo/ui/patterns/password-input"
import { Section } from "@serdeo/ui/patterns/section"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { useAction } from "@/shared/api"
import { FormError, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"
import { changeSettings, useStoreSettings } from "../api/settings"

export function Security({ settings: { devices } }: { settings: Settings }) {
  const t = useTranslations("settings.security")
  const format = useFormat()
  const store = useStoreSettings()

  const form = useAppForm(passwordInput, { current: "", password: "" })
  const password = useFormAction(form, {
    send: (input) => changeSettings("password", input),
    fields: { "password-wrong": "current" },
    onSuccess: () => {
      form.reset()
      toast.success({ title: t("passwordChanged") })
    },
  })
  const signOut = useAction({
    mutationFn: () => changeSettings("devices/sign-out"),
    onSuccess: (updated) => {
      store(updated)
      toast.success({ title: t("signedOut") })
    },
  })

  return (
    <>
      <Section title={t("password")}>
        <form
          noValidate
          onSubmit={password.submit}
          className="flex flex-col gap-5"
        >
          <FormField
            control={form.control}
            name="current"
            label={t("currentPassword")}
          >
            {(field) => (
              <PasswordInput autoComplete="current-password" {...field} />
            )}
          </FormField>
          <FormField
            control={form.control}
            name="password"
            label={t("newPassword")}
            description={t("newPasswordHelp")}
          >
            {(field) => (
              <PasswordInput autoComplete="new-password" {...field} />
            )}
          </FormField>
          <FormError message={password.error} />
          <ActionButton
            type="submit"
            pending={password.pending}
            className="self-end"
          >
            {t("changePassword")}
          </ActionButton>
        </form>
      </Section>

      <Section
        title={t("devices")}
        action={
          devices.length > 1 && (
            <ActionButton
              variant="outline"
              pending={signOut.isPending}
              onClick={() => signOut.mutate()}
            >
              {t("signOutOthers")}
            </ActionButton>
          )
        }
      >
        <ul className="-my-3 divide-y">
          {devices.map(({ id, name, place, at, current }) => (
            <li
              key={id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <span>
                <span className="block font-medium">{name}</span>
                <span className="text-[0.8125rem] text-muted-foreground">
                  <Dots items={[place, format.moment(at)]} />
                </span>
              </span>
              {current && (
                <StatusBadge tone="green">{t("thisDevice")}</StatusBadge>
              )}
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
