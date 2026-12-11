import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

const openIn = async (page: Page, language: "en" | "ar") => {
  await page.goto("/")
  if (language === "ar") {
    await page.getByRole("button", { name: "العربية" }).click()
  }
  await expect(page.locator("html")).toHaveAttribute("lang", language)
}

for (const [language, dir] of [
  ["en", "ltr"],
  ["ar", "rtl"],
] as const) {
  test(`${language}: direction, accessibility and width`, async ({ page }) => {
    const problems: string[] = []
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()))
    page.on("pageerror", (error) => problems.push(error.message))

    await openIn(page, language)
    await expect(page.locator("html")).toHaveAttribute("dir", dir)

    await page.getByLabel(/Visit date|تاريخ الزيارة/).click()
    await expect(page.getByRole("grid")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("grid")).toBeHidden()

    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations).toEqual([])

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
    expect(problems).toEqual([])
  })
}

test("the language is remembered after a reload", async ({ page }) => {
  await openIn(page, "ar")
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
})

test("an empty form shows every error and moves to the first field", async ({
  page,
}) => {
  await openIn(page, "en")
  await page.getByRole("button", { name: "Book visit" }).click()

  await expect(page.getByText("Fill in this field.")).toHaveCount(5)
  await expect(page.getByLabel("Customer name")).toBeFocused()
})

test("a visit can be booked with the keyboard", async ({ page }) => {
  await openIn(page, "en")
  await page.getByLabel("Customer name").fill("Olivia Bennett")
  await page.getByLabel("Email").fill("olivia@")
  await page.getByLabel("Phone").fill("+1 512 555 0121")
  await expect(page.getByText("Enter a full email address")).toBeVisible()
  await page.getByLabel("Email").fill("olivia@example.com")

  await page.getByLabel("Service").press("Enter")
  await page.getByRole("option", { name: "Drain cleaning" }).press("Enter")
  await expect(page.getByLabel("Service")).toContainText("Drain cleaning")

  await page.getByLabel("Visit date").press("Enter")
  await expect(page.getByRole("grid")).toBeVisible()
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("grid")).toBeHidden()

  await expect(
    page.getByRole("button", { name: /^Visit date \w{3} \d/ }),
  ).toBeFocused()

  await page.getByRole("button", { name: "Book visit" }).click()
  await expect(page.getByRole("status")).toContainText(
    /Booked for Olivia Bennett on .+ Price \$149\.00/,
  )
})

test("an unknown address shows the not-found page", async ({ page }) => {
  const response = await page.goto("/nothing-here")
  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible()
})
