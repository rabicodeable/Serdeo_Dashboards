import { customerDocumentQuery } from "@/entities/billing"
import { LanguageSwitcher } from "@/features/switch-language"
import { Prefetch } from "@/shared/api/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { CustomerDocumentView } from "./customer-document-view"

export const generateMetadata = pageTitle("billing.public.title")

/** Opened from a link on WhatsApp or in an email. No sign-in and no menu. */
export async function CustomerDocumentPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ payment?: string | string[] }>
}) {
  const { token } = await params
  const { payment } = await searchParams

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 pt-safe pb-10 md:gap-6">
      <header className="flex h-14 items-center justify-end print:hidden">
        <LanguageSwitcher />
      </header>
      <Prefetch queries={[customerDocumentQuery(token)]}>
        <CustomerDocumentView
          token={token}
          paymentFailed={payment === "failed"}
        />
      </Prefetch>
    </main>
  )
}
