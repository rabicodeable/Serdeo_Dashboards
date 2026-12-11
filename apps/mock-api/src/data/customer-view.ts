import { type Customer } from "@serdeo/contracts/customer"
import { taxOn } from "@serdeo/domain/tax"

import { currency, taxRate, type Workspace } from "./workspace"

/** A customer with the figures counted from their jobs. */
export function toCustomer(
  workspace: Workspace,
  stored: Workspace["customers"][number],
): Customer {
  const jobs = workspace.jobs.filter(
    ({ customerId, status }) =>
      customerId === stored.id && status !== "cancelled",
  )
  const sum = (status: string) =>
    jobs
      .filter((job) => job.status === status)
      .reduce((total, { price }) => total + price + taxOn(price, taxRate), 0)

  return {
    ...stored,
    currency,
    jobs: jobs.length,
    paid: sum("closed"),
    owed: sum("completed"),
  }
}
