import { expect, test } from "@playwright/test"

import { openWindow, press, signInAs } from "./support"

test.beforeEach(({ page }) => signInAs(page, "owner"))

test("a customer can be added, checked, changed and booked", async ({
  page,
}) => {
  await page.goto("/customers")
  await press(page, "New customer")
  const window = openWindow(page)
  await window.getByRole("button", { name: "Add customer" }).click()
  await expect(window.getByText("Fill in this field.")).toHaveCount(3)

  await window.getByLabel("Name or company").fill("Lakeside Cafe")
  await window.getByLabel("Phone").fill("512 555")
  await window.getByLabel("Email").fill("cafe@")
  await window.getByLabel("Address").fill("9 Lake St, 78701")
  await expect(window.getByText("with its country code")).toBeVisible()
  await expect(window.getByText("Enter a full email address")).toBeVisible()

  // The number of Olivia Bennett
  await window.getByLabel("Phone").fill("+1 (512) 555-0121")
  await window.getByLabel("Email").fill("")
  await window.getByRole("button", { name: "Add customer" }).click()
  await expect(window.getByText("already belongs to a customer")).toBeVisible()

  await window.getByLabel("Phone").fill("+1 512 555 0199")
  await window.getByRole("button", { name: "Add customer" }).click()
  await expect(
    page.getByRole("heading", { name: "Lakeside Cafe" }),
  ).toBeVisible()
  await expect(page.getByText("No jobs yet")).toBeVisible()

  await press(page, "Edit")
  await window.getByLabel("Name or company").fill("Lakeside Coffee")
  await window.getByRole("button", { name: "Save changes" }).click()
  await expect(
    page.getByRole("heading", { name: "Lakeside Coffee" }),
  ).toBeVisible()

  await press(page, "New job")
  await expect(page.getByRole("combobox", { name: "Customer" })).toHaveValue(
    "Lakeside Coffee",
  )
})

test("customers who owe money are easy to find", async ({ page }) => {
  await page.goto("/customers")
  const rows = page
    .getByRole("link", { name: /\w+ \w+/ })
    .filter({ visible: true })
  const owing = page.getByRole("button", { name: /^Owe money/ })
  const count = Number((await owing.innerText()).replace(/\D/g, ""))
  expect(count).toBeGreaterThan(0)
  expect(count).toBeLessThan(12)

  await owing.click()
  await expect(page).toHaveURL(/view=owing/)
  await expect(
    page
      .locator("main")
      .getByText("Greenway Offices LLC")
      .filter({ visible: true }),
  ).toHaveCount(0)
  await expect(page.locator("main").locator(rows)).toHaveCount(count)
})
