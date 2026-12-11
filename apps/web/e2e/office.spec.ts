import { expect, test } from "@playwright/test"

import { openWindow, press, signInAs } from "./support"

test.beforeEach(({ page }) => signInAs(page, "owner"))

test("a new service can be booked, and an archived one cannot", async ({
  page,
}) => {
  await page.goto("/services")
  await press(page, "New service")
  const window = openWindow(page)
  await window.getByLabel("Name in English").fill("Tap replacement")
  await window.getByRole("button", { name: "Save service" }).click()
  await expect(window.getByText("Fill in this field.")).toHaveCount(2)

  await window.getByRole("combobox", { name: "Skill" }).click()
  await page.getByRole("option", { name: "Plumbing" }).click()
  await window.getByLabel("Price", { exact: true }).fill("80")
  await window.getByLabel("Duration (minutes)").fill("5")
  await window.getByRole("button", { name: "Save service" }).click()
  await expect(window.getByText("Enter 15 or more.")).toBeVisible()
  await window.getByLabel("Duration (minutes)").fill("45")
  await window.getByRole("button", { name: "Save service" }).click()
  await expect(page.getByText("The service is saved")).toBeVisible()

  await press(page, "Tap replacement")
  await window.getByRole("button", { name: "Archive" }).click()
  await expect(page.getByText("Tap replacement is archived")).toBeVisible()
  await page.goto("/jobs")
  await press(page, "New job")
  await page.getByRole("combobox", { name: "Service" }).click()
  await expect(page.getByRole("option", { name: "Leak repair" })).toBeVisible()
  await expect(page.getByRole("option", { name: "Tap" })).toHaveCount(0)
})

test("hours must make sense, and people with jobs stay active", async ({
  page,
}) => {
  await page.goto("/team")
  await press(page, "Ali Hassan")
  const window = openWindow(page)
  await window.getByRole("combobox", { name: "Monday, to" }).click()
  await page.getByRole("option", { name: "6:00 AM" }).click()
  await window.getByRole("button", { name: "Save" }).click()
  await expect(window.getByText("must be after")).toBeVisible()
  await window.getByRole("button", { name: "Deactivate" }).click()
  await expect(page.getByText("still has jobs").first()).toBeVisible()
})

test("a lead becomes a customer with a quote", async ({ page }) => {
  await page.goto("/leads")
  await press(page, "Hannah Brooks")
  const window = openWindow(page)
  await window.getByRole("combobox", { name: "Status" }).click()
  await page.getByRole("option", { name: "Lost" }).click()
  await window.getByRole("button", { name: "Save lead" }).click()
  await expect(window.getByText("Fill in this field.")).toBeVisible()

  await window.getByRole("button", { name: /Make a customer/ }).click()
  await expect(page).toHaveURL(/\/quotes\/new\?customer=/)
  await expect(
    page.getByRole("combobox", { name: "Who is it for?" }),
  ).toHaveValue("Hannah Brooks")
})

test("settings are saved and used", async ({ page }) => {
  await page.goto("/settings")
  await page.getByRole("link", { name: "Quotes and invoices" }).click()
  await page.getByLabel("Tax rate").fill("5")
  await press(page, "Save changes")
  await expect(page.getByText("Changes are saved")).toBeVisible()
  await page.goto("/quotes/new")
  await expect(page.getByText("Tax 5%")).toBeVisible()

  await page.goto("/settings/security")
  await page.getByLabel("Current password").fill("wrong")
  await page.getByLabel("New password").fill("A-longer-pass-1")
  await press(page, "Change password")
  await expect(page.getByText("is not your current password")).toBeVisible()
})

test("customers cannot pay by card when payments are disconnected", async ({
  page,
}) => {
  await page.goto("/settings/connections")
  await press(page, "Disconnect")
  await openWindow(page).getByRole("button", { name: "Disconnect" }).click()
  await expect(page.getByText("Card payments is disconnected")).toBeVisible()

  await page.goto("/invoices?view=unpaid")
  await page
    .locator("main a[href^='/invoices/']:not([href$='/new'])")
    .filter({ visible: true })
    .first()
    .click()
  const link = page.getByRole("link", { name: "See customer page" })
  await page.goto((await link.getAttribute("href")) ?? "")
  await press(page, /^Pay/)
  await expect(
    page.getByText("Card payments are not possible").first(),
  ).toBeVisible()
})
