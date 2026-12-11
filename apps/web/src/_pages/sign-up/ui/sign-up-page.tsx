import Link from "next/link"
import { getTranslations } from "next-intl/server"

import { GoogleSignIn } from "@/features/sign-in-with-google"
import { pageTitle } from "@/shared/i18n/index.server"
import { routes } from "@/shared/routes"
import { AuthHeading } from "@/shared/ui"
import { SignUpForm } from "./sign-up-form"

export const generateMetadata = pageTitle("auth.signUp.title")

export async function SignUpPage() {
  const t = await getTranslations("auth.signUp")

  return (
    <>
      <AuthHeading title={t("title")} text={t("text")} />
      <GoogleSignIn />
      <SignUpForm />
      <p className="mt-6 text-center text-muted-foreground">
        {t("hasAccount")}{" "}
        <Link
          href={routes.signIn}
          className="font-medium text-primary hover:underline"
        >
          {t("signIn")}
        </Link>
      </p>
    </>
  )
}
