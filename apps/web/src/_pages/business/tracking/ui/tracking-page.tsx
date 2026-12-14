import { trackingQuery } from "@/entities/tracking"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { TrackingView } from "./tracking-view"

export const generateMetadata = pageTitle("tracking.title")

export async function TrackingPage() {
  await requirePermission("tracking.view")

  return (
    <Prefetch queries={[trackingQuery]}>
      {/* A public token, limited to our own addresses in the Mapbox account */}
      <TrackingView token={process.env.MAPBOX_TOKEN ?? ""} />
    </Prefetch>
  )
}
