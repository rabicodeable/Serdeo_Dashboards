import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

import { openWindow, press, setLanguage, signInAs } from "./support"

/**
 * pages.spec.ts checks closed pages. This checks what opens on top of them.
 * "region" is left out: a menu opens at the end of the page, outside its areas, by design.
 */
const check = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region"])
    .analyze()
  expect(violations.map(({ id, nodes }) => [id, nodes[0]?.html])).toEqual([])
}

for (const language of ["en", "ar"] as const) {
  test(`windows and menus are accessible in ${language}`, async ({ page }) => {
    await setLanguage(page, language)
    await signInAs(page, "owner")
    const en = language === "en"

    // Search menu
    await page.goto("/dashboard")
    await press(page, en ? "Search" : "بحث")
    await page.getByRole("combobox").fill("oli")
    await expect(page.getByRole("option").first()).toBeVisible()
    await check(page)
    await page.keyboard.press("Escape")

    // A form in a window
    await page.goto("/customers")
    await press(page, en ? "New customer" : "عميل جديد")
    await expect(openWindow(page)).toBeVisible()
    await check(page)
    await page.keyboard.press("Escape")

    // The menu on a lead card, then the lost reason window
    await page.goto("/leads")
    await page
      .getByRole("button", { name: en ? /^Actions for/ : /^إجراءات/ })
      .first()
      .click()
    await expect(page.getByRole("menuitem").first()).toBeVisible()
    await check(page)
    await page
      .getByRole("menuitem", { name: en ? "Move to Lost" : "انقل إلى خاسر" })
      .click()
    await expect(openWindow(page)).toBeVisible()
    await check(page)
  })
}
