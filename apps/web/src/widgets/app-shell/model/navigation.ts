import { type Permission } from "@serdeo/access/permissions"
import {
  CalendarIcon,
  InvoiceIcon,
  PaymentIcon,
  QuoteIcon,
  CustomersIcon,
  BusinessIcon,
  HomeIcon,
  JobsIcon,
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
    id: "customers",
    href: routes.customers,
    icon: CustomersIcon,
    permission: "customer.view",
    tab: true,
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
] as const satisfies Item[]

/** A menu entry stays active on the pages below it. */
export const isActive = (href: string, path: string) =>
  path === href || (href !== routes.admin && path.startsWith(`${href}/`))
