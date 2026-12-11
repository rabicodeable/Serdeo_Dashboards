import { getTranslations } from "next-intl/server"

import { pageTitle } from "@/shared/i18n/index.server"
import { routes } from "@/shared/routes"
import { AuthHeading, LinkButton } from "@/shared/ui"
import { ResetPasswordForm } from "./reset-password-form"

export const generateMetadata = pageTitle("auth.reset.title")

export async function ResetPasswordPage() {
  const t = await getTranslations("auth")

  return (
    <>
      <AuthHeading title={t("reset.title")} text={t("reset.text")} />
      <ResetPasswordForm demo={process.env.DEMO === "1"} />
      <LinkButton href={routes.signIn} variant="ghost" className="mt-3">
        {t("verify.back")}
      </LinkButton>
    </>
  )
}
