import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { integrationsQuery } from "../api/integrations"
import { IntegrationsView } from "./integrations-view"

export const generateMetadata = pageTitle("admin.integrations.title")

export async function IntegrationsPage() {
  await requirePermission("platform.health.view")

  return (
    <Prefetch queries={[integrationsQuery]}>
      <IntegrationsView />
    </Prefetch>
  )
}
