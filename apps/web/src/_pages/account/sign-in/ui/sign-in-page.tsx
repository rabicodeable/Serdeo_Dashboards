import Link from "next/link"
import { getTranslations } from "next-intl/server"

import { GoogleSignIn } from "@/features/sign-in-with-google"
import { pageTitle } from "@/shared/i18n/index.server"
import { routes } from "@/shared/routes"
import { AuthHeading } from "@/shared/ui"
import { SignInForm } from "./sign-in-form"

export const generateMetadata = pageTitle("auth.signIn.submit")

export async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  const t = await getTranslations("auth.signIn")

  return (
    <>
      <AuthHeading title={t("title")} text={t("text")} />
      <GoogleSignIn next={next} />
      <SignInForm next={next} demo={process.env.DEMO === "1"} />
      <p className="mt-6 text-center text-muted-foreground">
        {t("noAccount")}{" "}
        <Link
          href={routes.signUp}
          className="font-medium text-primary hover:underline"
        >
          {t("signUp")}
        </Link>
      </p>
    </>
  )
}
