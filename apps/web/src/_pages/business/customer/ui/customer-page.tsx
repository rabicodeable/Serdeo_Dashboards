import { customerQueries } from "@/entities/customer"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { CustomerView } from "./customer-view"

export const generateMetadata = pageTitle("customers.title")

export async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePermission("customer.view")
  const { id } = await params

  return (
    <Prefetch queries={[customerQueries.details(id)]}>
      <CustomerView id={id} />
    </Prefetch>
  )
}
