import { type ReactNode } from "react"

import { LanguageSwitcher } from "@/features/switch-language"
import { SessionProvider } from "@/shared/auth"
import { requireSession } from "@/shared/auth/index.server"
import { Logo } from "@/shared/ui"

/** One task on its own, without the menu: setting up a new business. */
export async function FocusLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider session={await requireSession()}>
      <div className="min-h-dvh pt-safe pb-safe">
        <header className="mx-auto flex h-18 w-full max-w-3xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <LanguageSwitcher />
        </header>
        <main className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6">
          {children}
        </main>
      </div>
    </SessionProvider>
  )
}
