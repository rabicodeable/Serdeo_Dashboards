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
  "service.view",
  "service.manage",
  "team.view",
  "team.manage",
  /** The live map of technicians (GPS-06). */
  "tracking.view",
  "lead.view",
  "lead.manage",
  "inbox.view",
  "inbox.reply",
  "assistant.view",
  "assistant.manage",
  "marketing.view",
  "marketing.manage",
  "report.view",
  /** Asking Serdeo for help. Works in a read-only account too. */
  "support.view",
  "settings.view",
  "settings.manage",
  "platform.overview.view",
  "platform.business.view",
  "platform.business.manage",
  /** Look at a business with the eyes of its owner. */
  "platform.business.view-as",
  "platform.billing.view",
  "platform.billing.manage",
  "platform.usage.view",
  "platform.support.view",
  "platform.support.manage",
  "platform.marketing.view",
  "platform.marketing.manage",
  "platform.health.view",
  "platform.health.manage",
  "platform.settings.view",
  "platform.settings.manage",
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
