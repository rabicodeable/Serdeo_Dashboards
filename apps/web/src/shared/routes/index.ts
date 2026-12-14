import { type Route } from "next"

/** Every page address in one place. */
export const routes = {
  home: "/",

  signIn: "/sign-in",
  signUp: "/sign-up",
  verify: "/verify",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",

  dashboard: "/dashboard",
  setup: "/setup",
  calendar: "/calendar",
  customers: "/customers",
  importCustomers: "/customers/import",
  customer: (id: string) => `/customers/${id}` as const,
  jobs: "/jobs",
  tracking: "/tracking",
  job: (id: string) => `/jobs/${id}` as const,
  quotes: "/quotes",
  newQuote: "/quotes/new",
  quote: (id: string) => `/quotes/${id}` as const,
  editQuote: (id: string) => `/quotes/${id}/edit` as const,
  invoices: "/invoices",
  newInvoice: "/invoices/new",
  invoice: (id: string) => `/invoices/${id}` as const,
  editInvoice: (id: string) => `/invoices/${id}/edit` as const,
  payments: "/payments",
  inbox: "/inbox",
  assistant: "/assistant",
  leads: "/leads",
  marketing: "/marketing",
  promoCodes: "/marketing/codes",
  reviews: "/marketing/reviews",
  reports: "/reports",
  help: "/help",
  notifications: "/notifications",
  question: (id: string) => `/help/${id}` as const,
  services: "/services",
  team: "/team",
  settings: "/settings",
  settingsPlan: "/settings/plan",
  setting: (section: string) => `/settings/${section}` as const,

  admin: "/admin",
  businesses: "/admin/businesses",
  business: (id: string) => `/admin/businesses/${id}` as const,
  subscriptions: "/admin/subscriptions",
  platformBilling: "/admin/billing",
  platformPlans: "/admin/billing/plans",
  platformCoupons: "/admin/billing/coupons",
  usage: "/admin/usage",
  integrations: "/admin/integrations",
  support: "/admin/support",
  ticket: (id: string) => `/admin/support/${id}` as const,
  growth: "/admin/marketing",
  health: "/admin/health",
  platformSettings: "/admin/settings",
  platformStaff: "/admin/settings/staff",
  platformAudit: "/admin/settings/audit",
} as const

const publicPaths: string[] = [
  routes.signIn,
  routes.signUp,
  routes.verify,
  routes.forgotPassword,
  routes.resetPassword,
]

/** Links that a business sends to its customers start with /p/. */
export const isPublicPath = (path: string) =>
  publicPaths.includes(path) || path.startsWith("/p/")

/** Carries the address of the page, so an ended session can come back to it. */
export const pathHeader = "x-serdeo-path"

/** Where to go after sign-in. Only pages of this app, never another website. */
export function safeNext(next: string | null | undefined) {
  // Browsers drop tabs and line breaks from addresses, so "/\t/evil" would become "//evil"
  if (!next?.startsWith("/") || /[\s\\]/.test(next)) return routes.home as Route
  const base = "http://own.invalid"
  const url = new URL(next, base)
  return (
    url.origin === base ? url.pathname + url.search + url.hash : routes.home
  ) as Route
}
