import { expect, test } from "@playwright/test"

import { openWindow, press, signInAs } from "./support"

const own = { "x-serdeo-client": "web" }

test.beforeEach(({ page }) => signInAs(page, "admin"))

test("staff look at a business as its owner, and cannot change it", async ({
  page,
}) => {
  await page.goto("/admin/businesses/1000")
  await press(page, "More actions")
  await page.getByRole("menuitem", { name: "View as owner" }).click()
  const window = openWindow(page)
  await window.getByRole("button", { name: "Start viewing" }).click()
  await expect(window.getByText("Fill in this field.").first()).toBeVisible()
  await window.getByLabel("Reason").fill("The owner asked for help")
  await window.getByLabel("Code from your app").fill("111111")
  await window.getByRole("button", { name: "Start viewing" }).click()
  await expect(window.getByRole("alert").first()).toBeVisible()
  await window.getByLabel("Code from your app").fill("123456")
  await window.getByRole("button", { name: "Start viewing" }).click()

  await expect(page).toHaveURL(/\/dashboard/)
  await expect(page.getByText("You are viewing")).toBeVisible()
  await page.goto("/customers")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(page.getByRole("button", { name: "New customer" })).toHaveCount(
    0,
  )
  // The API refuses it too, even where a read-only account may write
  const write = await page.request.post("/api/tickets", {
    headers: own,
    data: {},
  })
  expect(write.status()).toBe(403)
  expect((await page.request.get("/api/overview")).status()).toBe(403)

  await press(page, "Stop viewing")
  await expect(page).toHaveURL(/\/admin\/businesses\/1000/)
  await expect(page.getByText("The owner asked for help")).toBeVisible()
  await page.goto("/admin/settings/audit")
  await expect(
    page.getByText("Viewed as owner").filter({ visible: true }),
  ).toBeVisible()
})

test("an ended trial is extended and opens again", async ({ page }) => {
  await page.goto("/admin/businesses?status=ended")
  await page
    .locator("main a[href^='/admin/businesses/']")
    .filter({ visible: true })
    .first()
    .click()
  await expect(page.getByText("Trial ended").first()).toBeVisible()
  await press(page, "More actions")
  await page.getByRole("menuitem", { name: "Extend trial" }).click()
  const window = openWindow(page)
  await window.getByLabel("Extra days").fill("90")
  await window.getByRole("button", { name: "Extend trial" }).click()
  await expect(window.getByText("Enter 60 or less.")).toBeVisible()
  await window.getByLabel("Extra days").fill("10")
  await window.getByLabel("Reason").fill("Was on holiday")
  await window.getByRole("button", { name: "Extend trial" }).click()
  await expect(page.getByText("The trial is longer now")).toBeVisible()
  await expect(page.getByText("Was on holiday")).toBeVisible()
})

test("prices change with a reason, and never over a newer change", async ({
  page,
}) => {
  await page.goto("/admin/billing")
  await press(page, "Try again")
  await expect(page.getByText("The price is in use now")).toBeVisible()

  await press(page, "Kuwait")
  const window = openWindow(page)
  await window.getByLabel("Starter, per month").fill("12.5")
  // A colleague is faster
  const faster = await page.request.patch("/api/platform/prices/KW", {
    headers: own,
    data: {
      starter: 13_000,
      business: 28_000,
      pro: 53_000,
      yearlyDiscount: 10,
      trialDays: 14,
      version: 1,
      reason: "First",
    },
  })
  expect(faster.status()).toBe(200)
  await window.getByLabel("Reason").fill("Second")
  await window.getByRole("button", { name: "Save prices" }).click()
  await expect(window.getByRole("alert").first()).toBeVisible()
  await page.reload()
  await expect(
    page.getByText("13.000").filter({ visible: true }).first(),
  ).toBeVisible()
})

test("a question is taken, noted and answered", async ({ page }) => {
  await page.goto("/admin/support?view=open")
  await page
    .getByRole("link", { name: "WhatsApp stopped working" })
    .filter({ visible: true })
    .click()
  const assignee = page.getByRole("combobox", { name: "Who answers" })
  await assignee.click()
  await page.getByRole("option", { name: "Omar Siddiq" }).click()
  await expect(assignee).toContainText("Omar Siddiq")
  await page.getByRole("textbox", { name: "Write a note" }).fill("Token ended")
  await press(page, "Save note")
  await expect(page.getByText("Token ended")).toBeVisible()
  await page
    .getByRole("textbox", { name: "Write an answer" })
    .fill("Please connect WhatsApp again.")
  await press(page, "Send")
  await expect(page.getByText("Answered").first()).toBeVisible()
})

test("a colleague is invited, and the last one stays", async ({ page }) => {
  await page.goto("/admin/settings/staff")
  await press(page, "Add person")
  const window = openWindow(page)
  await window.getByLabel("Full name").fill("Priya Nair")
  await window.getByLabel("Email").fill("omar@serdeo.example")
  await window.getByRole("button", { name: "Send invitation" }).click()
  await expect(window.getByRole("alert").first()).toBeVisible()
  await window.getByLabel("Email").fill("priya@serdeo.example")
  await window.getByRole("button", { name: "Send invitation" }).click()
  await expect(page.getByText("The invitation is sent")).toBeVisible()

  const turnOff = (id: number) =>
    page.request.post(`/api/platform/staff/${id}/active`, {
      headers: own,
      data: { active: false },
    })
  expect((await turnOff(2)).status()).toBe(200)
  expect((await turnOff(1)).status()).toBe(409)
})

test("a failed message is tried again", async ({ page }) => {
  await page.goto("/admin/integrations")
  await expect(page.getByRole("button", { name: "Try again" })).toHaveCount(3)
  await press(page, "Try again")
  await expect(page.getByText("The message was handled")).toBeVisible()
  await expect(page.getByRole("button", { name: "Try again" })).toHaveCount(2)
})
