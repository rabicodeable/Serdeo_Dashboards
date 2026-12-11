import { businessQueries } from "@/entities/business"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { OverviewView } from "./overview-view"

export const generateMetadata = pageTitle("platform.overview.title")

export async function OverviewPage() {
  await requirePermission("platform.overview.view")

  return (
    <Prefetch queries={[businessQueries.overview]}>
      <OverviewView />
    </Prefetch>
  )
}
