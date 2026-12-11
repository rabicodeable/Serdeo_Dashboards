import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { dashboardQuery } from "../api/dashboard-query"
import { DashboardView } from "./dashboard-view"

export const generateMetadata = pageTitle("dashboard.title")

export async function DashboardPage() {
  await requirePermission("dashboard.view")

  return (
    <Prefetch queries={[dashboardQuery]}>
      <DashboardView />
    </Prefetch>
  )
}
