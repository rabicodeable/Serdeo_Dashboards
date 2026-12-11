import { type SearchParams } from "nuqs/server"

import { customerQueries } from "@/entities/customer"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { loadCustomerParams } from "../model/params"
import { Customers } from "./customers"

export const generateMetadata = pageTitle("customers.title")

export async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("customer.view")
  const params = await loadCustomerParams(searchParams)

  return (
    <Prefetch queries={[customerQueries.list(params)]}>
      <Customers />
    </Prefetch>
  )
}
