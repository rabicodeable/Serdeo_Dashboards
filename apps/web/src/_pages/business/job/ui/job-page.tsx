import { jobQueries } from "@/entities/job"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { JobView } from "./job-view"

export const generateMetadata = pageTitle("jobs.title")

export async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("job.view")
  const { id } = await params

  return (
    <Prefetch queries={[jobQueries.details(id)]}>
      {/* A public token, limited to our own addresses in the Mapbox account */}
      <JobView id={id} mapToken={process.env.MAPBOX_TOKEN ?? ""} />
    </Prefetch>
  )
}
