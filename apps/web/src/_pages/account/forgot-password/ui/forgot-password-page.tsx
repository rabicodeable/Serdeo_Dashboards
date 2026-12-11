import { getTranslations } from "next-intl/server"

import { pageTitle } from "@/shared/i18n/index.server"
import { routes } from "@/shared/routes"
import { AuthHeading, LinkButton } from "@/shared/ui"
import { ForgotPasswordForm } from "./forgot-password-form"

export const generateMetadata = pageTitle("auth.forgot.title")

export async function ForgotPasswordPage() {
  const t = await getTranslations("auth")

  return (
    <>
      <AuthHeading title={t("forgot.title")} text={t("forgot.text")} />
      <ForgotPasswordForm />
      <LinkButton href={routes.signIn} variant="ghost" className="mt-3">
        {t("verify.back")}
      </LinkButton>
    </>
  )
}
