import { useTranslations } from "next-intl"
import { type SearchParams } from "nuqs/server"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { ListSkeleton } from "@/shared/list"
import { auditQuery, rulesQuery, staffQuery } from "../api/settings"
import { loadAuditParams } from "../model/params"
import { Audit } from "./audit"
import { Rules } from "./rules"
import { Staff } from "./staff"

export const generateMetadata = pageTitle("admin.settings.title")

export const PlatformSettingsLoading = () => (
  <ListSkeleton title={useTranslations("admin.settings")("title")} />
)

export async function RulesPage() {
  await requirePermission("platform.settings.view")

  return (
    <Prefetch queries={[rulesQuery]}>
      <Rules />
    </Prefetch>
  )
}

export async function StaffPage() {
  await requirePermission("platform.settings.view")

  return (
    <Prefetch queries={[staffQuery]}>
      <Staff />
    </Prefetch>
  )
}

export async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("platform.settings.view")
  const params = await loadAuditParams(searchParams)

  return (
    <Prefetch queries={[auditQuery(params)]}>
      <Audit />
    </Prefetch>
  )
}
