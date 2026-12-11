import { type SearchParams } from "nuqs/server"

import { paymentQueries } from "@/entities/billing"
import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { loadPaymentParams } from "../model/params"
import { Payments } from "./payments"

export const generateMetadata = pageTitle("billing.payments.title")

export async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("payment.view")
  const params = await loadPaymentParams(searchParams)

  return (
    <Prefetch queries={[paymentQueries.list(params), paymentQueries.summary]}>
      <Payments />
    </Prefetch>
  )
}
