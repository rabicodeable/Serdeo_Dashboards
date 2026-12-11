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
  calendar: "/calendar",
  customers: "/customers",
  customer: (id: string) => `/customers/${id}` as const,
  jobs: "/jobs",
  job: (id: string) => `/jobs/${id}` as const,

  admin: "/admin",
  businesses: "/admin/businesses",
  business: (id: string) => `/admin/businesses/${id}` as const,
} as const

const publicPaths: string[] = [
  routes.signIn,
  routes.signUp,
  routes.verify,
  routes.forgotPassword,
  routes.resetPassword,
]

export const isPublicPath = (path: string) => publicPaths.includes(path)

/** Carries the address of the page, so an ended session can come back to it. */
export const pathHeader = "x-serdeo-path"

/** Where to go after sign-in. Only pages of this app, never another website. */
export function safeNext(next: string | null | undefined) {
  const isOwnPage = next && /^\/(?![/\\])[^\\]*$/.test(next)
  return (isOwnPage ? next : routes.home) as Route
}
