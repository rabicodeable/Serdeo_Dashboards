import Link from "next/link"
import { getTranslations } from "next-intl/server"

import { GoogleSignIn } from "@/features/sign-in-with-google"
import { pageTitle } from "@/shared/i18n/index.server"
import { routes } from "@/shared/routes"
import { AuthHeading } from "@/shared/ui"
import { SignInForm, type DemoAccounts } from "./sign-in-form"

/** They exist only in the sample-data API. */
const demoAccounts: DemoAccounts = {
  password: "Serdeo-demo-1",
  emails: { owner: "owner@serdeo.example", admin: "admin@serdeo.example" },
}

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
      <SignInForm
        next={next}
        demo={process.env.DEMO === "1" ? demoAccounts : undefined}
      />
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
