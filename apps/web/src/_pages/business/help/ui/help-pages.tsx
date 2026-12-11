import { useTranslations } from "next-intl"
import { type SearchParams } from "nuqs/server"

import { ticketQueries } from "@/entities/ticket"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { ListSkeleton } from "@/shared/list"
import { loadHelpParams } from "../model/params"
import { Help } from "./help"
import { Question } from "./question"

export const generateMetadata = pageTitle("tickets.help.title")

export const HelpLoading = () => (
  <ListSkeleton title={useTranslations("tickets")("help.title")} />
)

export async function HelpPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("support.view")
  const params = await loadHelpParams(searchParams)

  return (
    <Prefetch queries={[ticketQueries("tickets").list(params)]}>
      <Help />
    </Prefetch>
  )
}

export async function QuestionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePermission("support.view")
  const { id } = await params

  return (
    <Prefetch queries={[ticketQueries("tickets").details(id)]}>
      <Question id={id} />
    </Prefetch>
  )
}
