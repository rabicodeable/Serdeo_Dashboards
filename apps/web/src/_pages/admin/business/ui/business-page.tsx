import { businessQueries } from "@/entities/business"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { BusinessView } from "./business-view"

export const generateMetadata = pageTitle("platform.businesses.title")

export async function BusinessPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePermission("platform.business.view")
  const { id } = await params

  return (
    <Prefetch queries={[businessQueries.details(id)]}>
      <BusinessView id={id} />
    </Prefetch>
  )
}
