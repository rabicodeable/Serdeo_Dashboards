import { expect, test } from "@playwright/test"

import { openWindow, press, signInAs } from "./support"

test.beforeEach(({ page }) => signInAs(page, "owner"))

test("a quote goes from draft to signed, paid deposit and invoice", async ({
  page,
}) => {
  await page.goto("/quotes/new")
  await press(page, "Save draft")
  await expect(page.getByText("Fill in this field.")).toHaveCount(3)

  await page.getByRole("combobox", { name: "Who is it for?" }).fill("Marcus")
  await page.getByRole("option", { name: /Marcus Hill/ }).click()
  await page.getByLabel("Item").first().fill("Copper pipe")
  await page.getByLabel("Quantity").first().fill("1.5")
  await page.getByLabel("Price").first().fill("100")
  await press(page, "Add a service")
  await page.getByRole("menuitem", { name: /Leak repair/ }).click()
  await page
    .getByRole("checkbox", { name: "may leave this out" })
    .last()
    .check()
  await page.getByLabel("Discount").fill("120")
  await page.getByLabel("Deposit to confirm").fill("20")
  await expect(page.getByText("Enter 0 to 100.")).toBeVisible()
  await page.getByLabel("Discount").fill("10")
  // 150 less 10% and 8.25% tax
  await expect(page.getByText("$146.14").first()).toBeVisible()
  await press(page, "Save draft")

  await expect(page.getByText("Optional, not included")).toBeVisible()
  await press(page, "Send quote")
  await openWindow(page).getByRole("button", { name: "Send quote" }).click()
  await expect(page.getByText("is sent").first()).toBeVisible()
  const quoteUrl = page.url()

  const link = page.getByRole("link", { name: "See customer page" })
  await page.goto((await link.getAttribute("href")) ?? "")
  await page.getByRole("checkbox", { name: "Add this" }).check()
  await press(page, "Approve quote")
  await expect(page.getByText("the terms to continue")).toBeVisible()
  await page.getByLabel("Your full name").fill("Marcus Hill")
  await page.getByRole("checkbox", { name: "I accept" }).check()
  await press(page, "Approve quote")
  await expect(page.getByText("the quote is approved")).toBeVisible()

  await press(page, /Pay deposit/)
  await page.getByRole("button", { name: "Try a declined card" }).click()
  await expect(page.getByText("did not go through")).toBeVisible()
  await page.waitForLoadState("networkidle")
  await press(page, /Pay deposit/)
  await page.getByRole("button", { name: "Pay now" }).click()
  await expect(page.getByRole("button", { name: /Pay deposit/ })).toHaveCount(0)

  await page.goto(quoteUrl)
  await press(page, "Create invoice")
  await expect(page).toHaveURL(/\/invoices\//)
  await expect(page.getByText("Balance due")).toBeVisible()
})

test("an invoice is issued, paid in parts and cannot be void with money on it", async ({
  page,
}) => {
  await page.goto("/invoices?view=draft")
  await page
    .getByRole("link", { name: /Draft|Greenway/ })
    .filter({ visible: true })
    .first()
    .click()
  await press(page, "Issue and send")
  await openWindow(page).getByRole("button", { name: "Issue and send" }).click()
  await expect(page.getByRole("heading", { name: /INV-\d+/ })).toBeVisible()

  await press(page, "Record payment")
  const window = openWindow(page)
  await window.getByLabel("Amount").fill("99999")
  await window.getByRole("button", { name: "Record payment" }).click()
  await expect(window.getByText("This is more than")).toBeVisible()
  await window.getByLabel("Amount").fill("100")
  await window.getByRole("button", { name: "Record payment" }).click()
  await expect(page.getByText("Partly paid")).toBeVisible()

  await press(page, "More actions")
  await page.getByRole("menuitem", { name: "Void invoice" }).click()
  await window.getByLabel("Why is it void?").fill("Wrong price")
  await window.getByRole("button", { name: "Void invoice" }).click()
  await expect(
    page.getByText("Return the payments first").first(),
  ).toBeVisible()
})

test("approving a job makes its invoice, and paying it closes the job", async ({
  page,
}) => {
  await page.goto("/jobs/580")
  await press(page, "Approve and send")
  await openWindow(page).getByRole("button").last().click()
  await page.getByRole("link", { name: /INV-/ }).first().click()

  const link = page.getByRole("link", { name: "See customer page" })
  await page.goto((await link.getAttribute("href")) ?? "")
  await press(page, /^Pay/)
  await page.getByRole("button", { name: "Pay now" }).click()
  await expect(page.getByText("This invoice is paid")).toBeVisible()

  await page.goto("/jobs/580")
  await expect(
    page.locator("header").getByText("Paid", { exact: true }),
  ).toBeVisible()
})

test("a customer link with a wrong code shows nothing", async ({ page }) => {
  await page.context().clearCookies()
  await page.goto("/p/not-a-real-code")
  await expect(page.getByText("Page not found")).toBeVisible()
})
