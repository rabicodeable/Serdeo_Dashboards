import { useTranslations } from "next-intl"
import { type SearchParams } from "nuqs/server"

import { ticketQueries } from "@/entities/ticket"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { ListSkeleton } from "@/shared/list"
import { colleaguesQuery } from "../api/ticket-staff"
import { loadSupportParams } from "../model/params"
import { Support } from "./support"
import { TicketView } from "./ticket-view"

export const generateMetadata = pageTitle("admin.support.title")

export const SupportLoading = () => (
  <ListSkeleton title={useTranslations("admin.support")("title")} />
)

export async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("platform.support.view")
  const params = await loadSupportParams(searchParams)

  return (
    <Prefetch queries={[ticketQueries("platform/tickets").list(params)]}>
      <Support />
    </Prefetch>
  )
}

export async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePermission("platform.support.view")
  const { id } = await params

  return (
    <Prefetch
      queries={[ticketQueries("platform/tickets").details(id), colleaguesQuery]}
    >
      <TicketView id={id} />
    </Prefetch>
  )
}
