import { type Customer } from "@serdeo/contracts/customer"

import { balanceOf, paidOn } from "./billing"
import { currency, type Workspace } from "./workspace"

/** A customer with the figures counted from their jobs. */
export function toCustomer(
  workspace: Workspace,
  stored: Workspace["customers"][number],
): Customer {
  const jobs = workspace.jobs.filter(
    ({ customerId, status }) =>
      customerId === stored.id && status !== "cancelled",
  )
  const invoices = workspace.invoices.filter(
    ({ customerId }) => customerId === stored.id,
  )

  return {
    ...stored,
    currency,
    jobs: jobs.length,
    paid: invoices.reduce((sum, invoice) => sum + paidOn(invoice), 0),
    owed: invoices.reduce(
      (sum, invoice) => sum + balanceOf(workspace, invoice),
      0,
    ),
  }
}
