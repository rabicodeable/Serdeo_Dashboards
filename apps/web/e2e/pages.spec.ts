import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

import { setLanguage, setTheme, signInAs, watchProblems } from "./support"

/** Every page, in both languages and in dark mode, on a computer and a phone. New pages are added here. */
const pages = {
  nobody: [
    "/sign-in",
    "/sign-up",
    "/verify",
    "/forgot-password",
    "/reset-password",
  ],
  owner: [
    "/dashboard",
    "/jobs",
    "/jobs/580",
    "/jobs/582",
    "/tracking",
    "/tracking?t=1",
    "/calendar",
    "/calendar?view=week",
    "/customers",
    "/customers/1",
    "/customers/import",
    "/setup",
    "/setup?step=services",
    "/quotes",
    "/quotes/new",
    "/invoices",
    "/invoices/new",
    "/payments",
    "/inbox",
    "/inbox?chat=1",
    "/assistant",
    "/assistant?tab=behaviour",
    "/assistant?tab=questions",
    "/assistant?tab=website",
    "/marketing",
    "/marketing/codes",
    "/marketing/reviews",
    "/reports",
    "/reports?tab=bookings&range=90",
    "/reports?tab=team",
    "/reports?tab=customers",
    "/help",
    "/help/204",
    "/leads",
    "/leads?layout=list",
    "/services",
    "/team",
    "/settings",
    "/settings/profile",
    "/settings/hours",
    "/settings/booking",
    "/settings/documents",
    "/settings/connections",
    "/settings/plan",
    "/settings/security",
    "/notifications",
  ],
  admin: [
    "/admin",
    "/admin/businesses",
    "/admin/businesses/1005",
    "/admin/subscriptions",
    "/admin/billing",
    "/admin/billing/plans",
    "/admin/billing/coupons",
    "/admin/usage",
    "/admin/integrations",
    "/admin/support",
    "/admin/support/2040",
    "/admin/marketing",
    "/admin/health",
    "/admin/settings",
    "/notifications",
    "/admin/settings/staff",
    "/admin/settings/audit",
  ],
} as const

for (const [who, paths] of Object.entries(pages)) {
  for (const path of paths) {
    for (const [language, theme] of [
      ["en", "light"],
      ["ar", "light"],
      ["en", "dark"],
    ] as const) {
      const name = `${who} ${path} in ${language}${theme === "dark" ? ", dark" : ""}`
      test(name, async ({ page }) => {
        const problems = watchProblems(page)
        await setLanguage(page, language)
        await setTheme(page, theme)
        if (who !== "nobody") await signInAs(page, who as "owner" | "admin")

        await page.goto(path)
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
        await page.waitForLoadState("networkidle")

        const dir = language === "ar" ? "rtl" : "ltr"
        await expect(page.locator("html")).toHaveAttribute("dir", dir)

        const { violations } = await new AxeBuilder({ page }).analyze()
        expect(violations.map(({ id, nodes }) => [id, nodes[0]?.html])).toEqual(
          [],
        )

        const sideways = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        )
        expect(sideways).toBeLessThanOrEqual(0)
        expect(problems).toEqual([])
      })
    }
  }
}
