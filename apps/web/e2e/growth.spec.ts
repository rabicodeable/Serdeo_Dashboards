import { expect, test } from "@playwright/test"
import { readFile } from "node:fs/promises"

import { openWindow, press, signInAs } from "./support"

test.beforeEach(({ page }) => signInAs(page, "owner"))

test("a campaign says who gets it before it is sent", async ({ page }) => {
  await page.goto("/marketing")
  await press(page, "New campaign")
  const window = openWindow(page)
  await expect(window.getByText("left out without permission")).toBeVisible()
  const send = window.getByRole("button", { name: /Send to \d+ customers/ })
  await send.click()
  await expect(window.getByText("Fill in this field.")).toHaveCount(2)

  await window.getByLabel("Campaign", { exact: true }).fill("Spring offer")
  await window.getByLabel("Message in English").fill("Spring is here")
  await window.getByRole("combobox", { name: "When to send" }).click()
  await page.getByRole("option", { name: "On another day" }).click()
  await window.getByRole("button", { name: /Schedule for/ }).click()
  await expect(window.getByText("Fill in this field.")).toHaveCount(1)
  await window.getByRole("combobox", { name: "When to send" }).click()
  await page.getByRole("option", { name: "Right now" }).click()
  await send.click()
  await expect(page.getByText("The campaign is sent")).toBeVisible()
  await expect(
    page
      .getByRole("button", { name: "Spring offer" })
      .filter({ visible: true }),
  ).toBeVisible()
})

test("a promo code is checked and cannot be used twice", async ({ page }) => {
  await page.goto("/marketing/codes")
  await press(page, "New promo code")
  const window = openWindow(page)
  await window.getByLabel("Code", { exact: true }).fill("warm15")
  await window.getByLabel("Discount", { exact: true }).fill("120")
  await window.getByRole("button", { name: /Valid until/ }).click()
  await page.getByRole("gridcell").getByRole("button").last().click()
  await window.getByRole("button", { name: "Save code" }).click()
  await expect(window.getByText("Enter 0 to 100.")).toBeVisible()
  await window.getByLabel("Discount", { exact: true }).fill("10")
  await window.getByRole("button", { name: "Save code" }).click()
  await expect(window.getByText("This code already exists")).toBeVisible()
  await window.getByLabel("Code", { exact: true }).fill("spring10")
  await window.getByRole("button", { name: "Save code" }).click()
  await expect(page.getByText("SPRING10 is saved")).toBeVisible()
})

test("a report can be downloaded", async ({ page }) => {
  await page.goto("/reports")
  await press(page, "90 days")
  await expect(page).toHaveURL(/range=90/)
  await press(page, "Team")
  await expect(
    page.getByText("Ali Hassan").filter({ visible: true }),
  ).toBeVisible()
  const download = page.waitForEvent("download")
  await press(page, "Download")
  const path = await (await download).path()
  expect(await readFile(path, "utf8")).toContain('"Ali Hassan"')
})

test("a question to Serdeo gets an answer page", async ({ page }) => {
  await page.goto("/help")
  await press(page, "Ask a question")
  const window = openWindow(page)
  await window.getByRole("button", { name: "Send" }).click()
  await expect(window.getByText("Fill in this field.")).toHaveCount(3)
  await window.getByLabel("Subject").fill("Two calendars")
  await window.getByRole("combobox", { name: "About" }).click()
  await page.getByRole("option", { name: "Bookings and calendar" }).click()
  await window.getByLabel("What happened?").fill("Can I have two calendars?")
  await window.getByRole("button", { name: "Send" }).click()

  await expect(
    page.getByRole("heading", { name: "Two calendars" }),
  ).toBeVisible()
  await page
    .getByRole("textbox", { name: "Write an answer" })
    .fill("One more thing")
  await press(page, "Send")
  await expect(page.getByText("One more thing")).toBeVisible()
  await press(page, "More actions")
  await page.getByRole("menuitem", { name: "Close question" }).click()
  await expect(page.getByText("The question is closed")).toBeVisible()
})
