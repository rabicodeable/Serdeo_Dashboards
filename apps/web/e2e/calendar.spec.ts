import { expect, test } from "@playwright/test"

import { openWindow, press, signInAs } from "./support"

test.beforeEach(({ page }) => signInAs(page, "owner"))

test("the calendar shows today and moves through time", async ({ page }, {
  project,
}) => {
  await page.goto("/calendar")
  const visit = page
    .getByRole("link", { name: /Olivia Bennett/ })
    .filter({ visible: true })
  await expect(visit.first()).toBeVisible()

  if (project.name === "desktop") {
    await press(page, "Week")
    await expect(page).toHaveURL(/view=week/)
    await press(page, "Next week")
    await expect(page).toHaveURL(/day=/)
    await press(page, "Today")
    await expect(page).not.toHaveURL(/day=/)
  } else {
    await press(page, "Next week")
    await expect(page).toHaveURL(/day=/)
    await press(page, "Previous week")
  }
  await visit.first().click()
  await expect(page).toHaveURL(/\/jobs\/\d+/)
})

test("a job moves only to a free time", async ({ page }) => {
  // Waits for someone to be assigned
  await page.goto("/jobs/586")
  await expect(page.getByText("Not assigned").first()).toBeVisible()
  await press(page, "Plan visit")

  const window = openWindow(page)
  await window.getByRole("radio").nth(4).check()
  const time = await window.getByRole("radio").nth(4).locator("..").innerText()
  await window.getByRole("combobox", { name: "Technician" }).click()
  await page.getByRole("option", { name: "James Reed" }).click()
  await window.getByRole("button", { name: "Save time" }).click()

  await expect(page.getByText("J-0586 has a new time")).toBeVisible()
  await expect(page.getByText("James Reed").first()).toBeVisible()
  await expect(page.getByText(new RegExp(`^${time} –`))).toBeVisible()
  await expect(page.getByText("Scheduled").first()).toBeVisible()
})
