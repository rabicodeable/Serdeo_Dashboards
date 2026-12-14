import { expect, test } from "@playwright/test"

import { signInAs } from "./support"

test("dark mode is chosen in the header and remembered", async ({ page }, {
  project,
}) => {
  test.skip(project.name === "phone", "Phones choose it in the More menu")
  await signInAs(page, "owner")
  await page.goto("/dashboard")
  const html = page.locator("html")

  await page.getByRole("button", { name: "Theme" }).click()
  await page.getByRole("menuitemradio", { name: "Dark" }).click()
  await expect(html).toHaveClass(/\bdark\b/)
  await page.reload()
  await expect(html).toHaveClass(/\bdark\b/)

  await page.getByRole("button", { name: "Theme" }).click()
  await page.getByRole("menuitemradio", { name: "Light" }).click()
  await expect(html).not.toHaveClass(/\bdark\b/)
})

test("phones choose the theme in the More menu", async ({ page }, {
  project,
}) => {
  test.skip(project.name !== "phone", "Computers use the header")
  await signInAs(page, "owner")
  await page.goto("/jobs")
  await page.getByRole("button", { name: "More" }).click()
  await page
    .getByRole("group", { name: "Theme" })
    .getByRole("button", { name: "Dark" })
    .click()
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
})

test("the header switches the language and shows the account", async ({
  page,
}, { project }) => {
  test.skip(project.name === "phone", "Phones have no header bar")
  await signInAs(page, "admin")
  await page.goto("/admin")
  const header = page.getByRole("banner", { name: "Tools" })
  await expect(
    header.getByRole("button", { name: /Notifications/ }),
  ).toBeVisible()
  await header.getByRole("button", { name: "العربية" }).click()
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await expect(page.getByRole("banner", { name: "الأدوات" })).toBeVisible()
})
