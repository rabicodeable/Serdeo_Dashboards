import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { setupQuery } from "../api/setup-api"
import { SetupView } from "./setup-view"

export const generateMetadata = pageTitle("setup.title")

export async function SetupPage() {
  await requirePermission("settings.manage")

  return (
    <Prefetch queries={[setupQuery]}>
      <SetupView />
    </Prefetch>
  )
}
