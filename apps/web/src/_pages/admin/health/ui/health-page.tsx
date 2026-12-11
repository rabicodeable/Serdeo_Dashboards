import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { healthQuery } from "../api/health"
import { HealthView } from "./health-view"

export const generateMetadata = pageTitle("admin.health.title")

export async function HealthPage() {
  await requirePermission("platform.health.view")

  return (
    <Prefetch queries={[healthQuery]}>
      <HealthView />
    </Prefetch>
  )
}
