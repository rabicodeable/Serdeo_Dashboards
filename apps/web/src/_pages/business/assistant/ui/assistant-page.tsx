import { getTranslations } from "next-intl/server"

import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { PlanNeeded } from "@/shared/ui"
import { assistantQuery } from "../api/assistant"
import { AssistantView } from "./assistant-view"

export const generateMetadata = pageTitle("assistant.title")

export async function AssistantPage() {
  const { features } = await requirePermission("assistant.view")
  if (!features.includes("assistant")) {
    const t = await getTranslations("assistant")
    return (
      <>
        <PageHeader title={t("title")} />
        <PlanNeeded feature="assistant" />
      </>
    )
  }

  return (
    <Prefetch queries={[assistantQuery]}>
      <AssistantView />
    </Prefetch>
  )
}
