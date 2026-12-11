import { expect, test } from "@playwright/test"

import { openWindow, press, signInAs } from "./support"

test("staff suspend a business with a reason and bring it back", async ({
  page,
}) => {
  await signInAs(page, "admin")
  await page.goto("/admin/businesses?status=active")
  await page
    .getByRole("link")
    .filter({ visible: true })
    .getByText(/Cleaning|Cooling|Electric|Plumbing|Gardens/)
    .first()
    .click()
  await expect(page.getByText("Active").first()).toBeVisible()

  const window = openWindow(page)
  await press(page, "Suspend")
  await window.getByRole("button", { name: "Suspend" }).click()
  await expect(window.getByText("Write a short reason.")).toBeVisible()
  await window.getByRole("textbox").fill("Did not answer for 30 days")
  await window.getByRole("button", { name: "Suspend" }).click()
  await expect(page.getByText("Did not answer for 30 days")).toBeVisible()

  await press(page, "Reactivate")
  await window.getByRole("textbox").fill("Paid today")
  await window.getByRole("button", { name: "Reactivate" }).click()
  await expect(page.getByText("Paid today")).toBeVisible()
})
