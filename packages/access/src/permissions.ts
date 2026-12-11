/** Everything a person can be allowed to do. Code asks for these, never for a role. */
export const permissions = [
  "dashboard.view",
  "customer.view",
  "customer.manage",
  "job.view",
  "job.manage",
  "job.approve",
  "quote.view",
  "quote.manage",
  "invoice.view",
  "invoice.manage",
  "invoice.issue",
  "payment.view",
  "payment.record",
  "payment.refund",
  "platform.overview.view",
  "platform.business.view",
  "platform.business.manage",
] as const

export type Permission = (typeof permissions)[number]

/** Permissions that only look. The rest change something, so a read-only account cannot use them. */
const isView = (permission: Permission) => permission.endsWith(".view")

type Access = {
  permissions: readonly Permission[]
  business: { readOnly: boolean } | null
}

export const can = (access: Access, permission: Permission) =>
  access.permissions.includes(permission) &&
  (isView(permission) || !access.business?.readOnly)
