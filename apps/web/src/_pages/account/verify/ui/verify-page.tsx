import { getTranslations } from "next-intl/server"

import { pageTitle } from "@/shared/i18n/index.server"
import { routes } from "@/shared/routes"
import { AuthHeading, LinkButton } from "@/shared/ui"
import { VerifyForm } from "./verify-form"

export const generateMetadata = pageTitle("auth.verify.title")

/** The second step: from an authenticator app for staff, by email for new accounts. */
export async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string; next?: string }>
}) {
  const { step, next } = await searchParams
  const byEmail = step === "email-code"
  const t = await getTranslations("auth.verify")

  return (
    <>
      <AuthHeading
        title={t("title")}
        text={t(byEmail ? "emailText" : "appText")}
      />
      <VerifyForm
        next={next}
        byEmail={byEmail}
        demo={process.env.DEMO === "1"}
      />
      <LinkButton href={routes.signIn} variant="ghost" className="mt-3">
        {t("back")}
      </LinkButton>
    </>
  )
}
