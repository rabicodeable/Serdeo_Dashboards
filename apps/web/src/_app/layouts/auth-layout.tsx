import { redirect } from "next/navigation"
import { type ReactNode } from "react"

import { LanguageSwitcher } from "@/features/switch-language"
import { getSession } from "@/shared/auth/index.server"
import { routes } from "@/shared/routes"
import { Logo } from "@/shared/ui"
import { AuthBanner } from "@/widgets/auth-banner"

/** Banner at the start side, form at the other. Only the form on phones. */
export async function AuthLayout({ children }: { children: ReactNode }) {
  if (await getSession()) redirect(routes.home)

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <AuthBanner />
      <div className="flex flex-col bg-card px-5 pt-safe pb-safe sm:px-10">
        <header className="flex h-18 items-center justify-between lg:justify-end">
          <Logo className="lg:hidden" />
          <LanguageSwitcher />
        </header>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center pb-10 max-sm:justify-start max-sm:pt-6">
          {children}
        </main>
      </div>
    </div>
  )
}
