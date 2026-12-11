import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { PlanNeeded } from "@/shared/ui"
import { chatQuery, chatsQuery } from "../api/inbox"
import { loadInboxParams } from "../model/params"
import { Inbox } from "./inbox"
import { InboxHeader } from "./inbox-header"

export const generateMetadata = pageTitle("inbox.title")

export async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const { features } = await requirePermission("inbox.view")
  if (!features.includes("inbox")) {
    return (
      <>
        <InboxHeader />
        <PlanNeeded feature="inbox" />
      </>
    )
  }
  const { chat, ...search } = await loadInboxParams(searchParams)

  return (
    <Prefetch
      queries={[chatsQuery(search), ...(chat ? [chatQuery(chat)] : [])]}
    >
      <Inbox />
    </Prefetch>
  )
}
