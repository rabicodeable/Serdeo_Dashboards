import { expect, test } from "@playwright/test"

import { openWindow, press, signInAs } from "./support"

test.beforeEach(({ page }) => signInAs(page, "owner"))

test("search, views and filters live in the address", async ({ page }) => {
  await page.goto("/jobs")
  await press(page, /^To check/)
  await expect(page).toHaveURL(/view=check/)

  await page.getByRole("searchbox").fill("olivia")
  await expect(page).toHaveURL(/q=olivia/)
  await expect(page.getByText(/^1–\d+ of \d+$/)).toBeVisible()

  await press(page, "Technician")
  await page.getByRole("checkbox", { name: "Maria Lopez" }).check()
  await page.keyboard.press("Escape")
  await expect(page.getByText("Nothing to show here")).toBeVisible()

  await page.reload()
  await expect(page.getByRole("searchbox")).toHaveValue("olivia")
  await press(page, "Clear all")
  await expect(page.getByRole("searchbox")).toHaveValue("")
  await expect(page).toHaveURL(/\/jobs\?view=check$/)
})

test("approving the work sends the payment link", async ({ page }) => {
  await page.goto("/jobs/580")
  await press(page, /Before 1/)
  await expect(openWindow(page)).toContainText("Taken at 9:08 AM")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Escape")

  await press(page, "Approve and send link")
  const window = openWindow(page)
  await expect(window).toContainText("pay $161.29")
  await window.getByRole("button", { name: "Approve and send link" }).click()

  await expect(page.getByText(/Payment link sent to Olivia/)).toBeVisible()
  await expect(page.getByText("Waiting for payment").first()).toBeVisible()
  await press(page, "Send reminder")
  await expect(
    page.getByText("Payment reminder sent").filter({ visible: true }),
  ).toBeVisible()
})

test("sending work back needs a reason", async ({ page }) => {
  await page.goto("/jobs/580")
  await press(page, "Send back")
  const window = openWindow(page)
  await window.getByRole("button", { name: "Send back" }).click()
  await expect(window.getByText("Write a short reason.")).toBeVisible()

  await window.getByRole("textbox").fill("The pipe still drips")
  await window.getByRole("button", { name: "Send back" }).click()
  await expect(window).toBeHidden()
  await expect(
    page.getByText("The pipe still drips").filter({ visible: true }),
  ).toBeVisible()
})

test("a job can be booked with the keyboard and then cancelled", async ({
  page,
}) => {
  await page.goto("/jobs")
  await press(page, "New job")
  await press(page, "Book job")
  await expect(page.getByText("Fill in this field.")).toHaveCount(3)

  const customer = page.getByRole("combobox", { name: "Customer" })
  await customer.fill("emma")
  await customer.press("ArrowDown")
  await customer.press("Enter")
  await expect(customer).toHaveValue("Emma Walsh")

  await page.getByRole("combobox", { name: "Service" }).press("Enter")
  await page.getByRole("option", { name: "Drain cleaning" }).press("Enter")

  // Tomorrow or later, so the test also works in the evening
  await page.getByRole("button", { name: /^Day / }).press("Enter")
  await expect(page.getByRole("grid")).toBeVisible()
  const day = page.locator("[role=gridcell] button:focus")
  const today = await day.innerText()
  await page.keyboard.press("ArrowDown")
  await expect(day).not.toHaveText(today)
  await page.keyboard.press("Enter")

  await page.getByRole("radio").first().press("Space")
  await press(page, "Book job")
  await expect(page.getByRole("heading", { name: "J-0588" })).toBeVisible()

  await press(page, "More actions")
  await page.getByRole("menuitem", { name: "Cancel job" }).click()
  const window = openWindow(page)
  await window.getByRole("textbox").fill("The customer moved away")
  await window.getByRole("button", { name: "Cancel job" }).click()
  await expect(page.getByText("Cancelled").first()).toBeVisible()
})

test("a job that does not exist shows the not-found page", async ({ page }) => {
  await page.goto("/jobs/999999")
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible()
})

test("a lost connection is explained and can be tried again", async ({
  page,
}) => {
  await page.goto("/jobs")
  await page.route("**/api/jobs?*", (route) => route.abort())
  await press(page, /^Open/)
  await expect(page.getByText("No connection")).toBeVisible({ timeout: 15_000 })
  await page.unroute("**/api/jobs?*")
  await press(page, "Try again")
  await expect(page.getByText(/^1–\d+ of \d+$/)).toBeVisible()
})
