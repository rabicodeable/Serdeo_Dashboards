import { type Permission } from "@serdeo/access/permissions"
import {
  AiIcon,
  CalendarIcon,
  InvoiceIcon,
  PaymentIcon,
  QuoteIcon,
  CustomersIcon,
  BusinessIcon,
  HelpIcon,
  HomeIcon,
  JobsIcon,
  LeadsIcon,
  MarketingIcon,
  MessageIcon,
  MoneyIcon,
  PlugIcon,
  PulseIcon,
  SubscriptionIcon,
  ReportsIcon,
  ServicesIcon,
  SettingsIcon,
  TeamIcon,
  TrackingIcon,
} from "@serdeo/ui/icons"

import { routes } from "@/shared/routes"

type Item = {
  id: string
  href: string
  icon: typeof HomeIcon
  permission: Permission
  /** The first four are also in the bar at the bottom on phones. */
  tab?: boolean
}

/** The menu of both dashboards. Each person sees the entries they have permission for. */
export const navigation = [
  {
    id: "home",
    href: routes.dashboard,
    icon: HomeIcon,
    permission: "dashboard.view",
    tab: true,
  },
  {
    id: "calendar",
    href: routes.calendar,
    icon: CalendarIcon,
    permission: "job.view",
    tab: true,
  },
  {
    id: "jobs",
    href: routes.jobs,
    icon: JobsIcon,
    permission: "job.view",
    tab: true,
  },
  {
    id: "tracking",
    href: routes.tracking,
    icon: TrackingIcon,
    permission: "tracking.view",
  },
  {
    id: "customers",
    href: routes.customers,
    icon: CustomersIcon,
    permission: "customer.view",
    tab: true,
  },
  {
    id: "inbox",
    href: routes.inbox,
    icon: MessageIcon,
    permission: "inbox.view",
  },
  {
    id: "leads",
    href: routes.leads,
    icon: LeadsIcon,
    permission: "lead.view",
  },
  {
    id: "quotes",
    href: routes.quotes,
    icon: QuoteIcon,
    permission: "quote.view",
  },
  {
    id: "invoices",
    href: routes.invoices,
    icon: InvoiceIcon,
    permission: "invoice.view",
  },
  {
    id: "payments",
    href: routes.payments,
    icon: PaymentIcon,
    permission: "payment.view",
  },
  {
    id: "assistant",
    href: routes.assistant,
    icon: AiIcon,
    permission: "assistant.view",
  },
  {
    id: "marketing",
    href: routes.marketing,
    icon: MarketingIcon,
    permission: "marketing.view",
  },
  {
    id: "reports",
    href: routes.reports,
    icon: ReportsIcon,
    permission: "report.view",
  },
  {
    id: "services",
    href: routes.services,
    icon: ServicesIcon,
    permission: "service.view",
  },
  {
    id: "team",
    href: routes.team,
    icon: TeamIcon,
    permission: "team.view",
  },
  {
    id: "settings",
    href: routes.settings,
    icon: SettingsIcon,
    permission: "settings.view",
  },
  {
    id: "help",
    href: routes.help,
    icon: HelpIcon,
    permission: "support.view",
  },
  {
    id: "overview",
    href: routes.admin,
    icon: HomeIcon,
    permission: "platform.overview.view",
    tab: true,
  },
  {
    id: "businesses",
    href: routes.businesses,
    icon: BusinessIcon,
    permission: "platform.business.view",
    tab: true,
  },
  {
    id: "subscriptions",
    href: routes.subscriptions,
    icon: SubscriptionIcon,
    permission: "platform.billing.view",
    tab: true,
  },
  {
    id: "support",
    href: routes.support,
    icon: HelpIcon,
    permission: "platform.support.view",
    tab: true,
  },
  {
    id: "billing",
    href: routes.platformBilling,
    icon: MoneyIcon,
    permission: "platform.billing.view",
  },
  {
    id: "usage",
    href: routes.usage,
    icon: ReportsIcon,
    permission: "platform.usage.view",
  },
  {
    id: "integrations",
    href: routes.integrations,
    icon: PlugIcon,
    permission: "platform.health.view",
  },
  {
    id: "growth",
    href: routes.growth,
    icon: MarketingIcon,
    permission: "platform.marketing.view",
  },
  {
    id: "health",
    href: routes.health,
    icon: PulseIcon,
    permission: "platform.health.view",
  },
  {
    id: "platformSettings",
    href: routes.platformSettings,
    icon: SettingsIcon,
    permission: "platform.settings.view",
  },
] as const satisfies Item[]

/** A menu entry stays active on the pages below it. */
export const isActive = (href: string, path: string) =>
  path === href || (href !== routes.admin && path.startsWith(`${href}/`))
