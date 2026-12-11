import { expect, test, type Page } from "@playwright/test"

import { press, signInAs } from "./support"

/** The bell is a menu on a computer and a link to the page on a phone. */
const bell = (page: Page, name: RegExp) =>
  page
    .getByRole("button", { name })
    .or(page.getByRole("link", { name }))
    .filter({ visible: true })
    .first()

const search = async (page: Page, text: string) => {
  const box = page.getByRole("combobox", { name: "Search Serdeo" })
  // A tap before the page has finished loading does nothing, so tap again
  await expect(async () => {
    await press(page, "Search")
    await expect(box).toBeFocused({ timeout: 2000 })
  }).toPass()
  await box.fill(text)
}

test("unread notifications are counted, then marked as read", async ({ page }, {
  project,
}) => {
  await signInAs(page, "owner")
  await page.goto("/dashboard")

  await bell(page, /^Notifications, 4 unread$/).click()
  if (project.name === "phone") await expect(page).toHaveURL(/notifications$/)
  await expect(page.getByText(/message from Marcus Hill/).first()).toBeVisible()
  await press(page, "Mark all as read")

  if (project.name === "phone") await page.goto("/dashboard")
  else await page.keyboard.press("Escape")
  await expect(bell(page, /^Notifications$/)).toBeVisible()
})

test("a notification opens what it is about", async ({ page }) => {
  await signInAs(page, "owner")
  await page.goto("/notifications")
  await expect(page.getByText("Today")).toBeVisible()
  await page.getByRole("link", { name: /message from Marcus Hill/ }).click()
  await expect(page).toHaveURL(/inbox\?chat=/)
})

test("search finds a customer and opens it with the keyboard", async ({
  page,
}, { project }) => {
  await signInAs(page, "owner")
  await page.goto("/dashboard")
  if (project.name === "desktop") {
    await page.keyboard.press("Control+k")
    await expect(page.getByRole("combobox")).toBeFocused()
    await page.keyboard.press("Escape")
  }

  await search(page, "oli")
  await expect(
    page.getByRole("option", { name: /Olivia Bennett/ }).first(),
  ).toBeVisible()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/customers\/\d+$/)
  await expect(
    page.getByRole("heading", { level: 1, name: "Olivia Bennett" }),
  ).toBeVisible()

  await page.goto("/dashboard")
  await search(page, "zzzz")
  await expect(page.getByText(/Nothing found for "zzzz"/)).toBeVisible()
  await page.getByRole("combobox").fill("import")
  await page.getByRole("option", { name: "Import customers" }).click()
  await expect(page).toHaveURL(/customers\/import$/)
})

test("search shows only the actions the person may use", async ({ page }) => {
  await signInAs(page, "readonly")
  await page.goto("/dashboard")
  await search(page, "quo")
  await expect(page.getByRole("option", { name: "Quotes" })).toBeVisible()
  await expect(page.getByRole("option", { name: "New quote" })).toHaveCount(0)
})

test("staff search finds a business", async ({ page }) => {
  await signInAs(page, "admin")
  await page.goto("/admin")
  await search(page, "maple")
  await page
    .getByRole("option", { name: /Maple Park/ })
    .first()
    .click()
  await expect(page).toHaveURL(/admin\/businesses\/\d+$/)
})
