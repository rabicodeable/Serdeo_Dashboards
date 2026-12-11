import { expect, test, type Page } from "@playwright/test"

import { openWindow, signInAs } from "./support"

const column = (page: Page, status: string) =>
  page.getByRole("region", { name: new RegExp(`^${status}:`) })

/** The menu on a card does everything a drag does, on any screen. */
const menu = async (page: Page, name: string, item: string) => {
  await page.getByRole("button", { name: `Actions for ${name}` }).click()
  await page.getByRole("menuitem", { name: item }).click()
}

test("cards move between columns, and lost needs a reason", async ({ page }, {
  project,
}) => {
  await signInAs(page, "owner")
  await page.goto("/leads")
  const card = (name: string) => page.locator("article", { hasText: name })

  if (project.name === "desktop") {
    await card("Hannah Brooks").dragTo(column(page, "Contacted"))
  } else {
    await menu(page, "Hannah Brooks", "Move to Contacted")
  }
  await expect(
    column(page, "Contacted").getByText("Hannah Brooks"),
  ).toBeVisible()
  await expect(column(page, "New").getByText("Hannah Brooks")).toHaveCount(0)

  await menu(page, "Omar Farouk", "Move to Lost")
  const window = openWindow(page)
  await window.getByRole("button", { name: "Mark as lost" }).click()
  await expect(window.getByText("Fill in this field.")).toBeVisible()
  await window.getByRole("radio", { name: "Other reason" }).check()
  await window
    .getByRole("textbox", { name: "Write the reason" })
    .fill("Wants a different brand")
  await window.getByRole("button", { name: "Mark as lost" }).click()
  await expect(page.getByText("Omar Farouk moved to Lost")).toBeVisible()
  const lost = column(page, "Lost")
  await expect(lost.getByText("Omar Farouk")).toBeVisible()
  await expect(lost.getByText("Wants a different brand")).toBeVisible()

  // The board and the list show the same leads
  await page.getByRole("button", { name: "List", exact: true }).click()
  await expect(page).toHaveURL(/layout=list/)
  await expect(
    page.getByRole("group", { name: "Lead views" }).getByRole("button", {
      name: /Lost/,
    }),
  ).toBeVisible()
})

test("a lead becomes a customer, a quote or a job in one step", async ({
  page,
}) => {
  await signInAs(page, "owner")
  await page.goto("/leads")
  await menu(page, "Ben Foster", "Make a customer")
  await expect(page.getByText("Ben Foster is now a customer")).toBeVisible()

  await menu(page, "Omar Farouk", "Book a job")
  const window = openWindow(page)
  await expect(window.getByRole("heading", { name: "New job" })).toBeVisible()
  await expect(window.getByRole("combobox", { name: "Customer" })).toHaveValue(
    "Omar Farouk",
  )
  await window.getByRole("button", { name: "Cancel" }).click()
  await expect(window).toBeHidden()
  await expect(column(page, "Won").getByText("Omar Farouk")).toBeVisible()

  await menu(page, "Riverside Cafe", "Write a quote")
  await expect(page).toHaveURL(/\/quotes\/new\?customer=/)
})

test("follow-ups that are due show on Home", async ({ page }) => {
  await signInAs(page, "owner")
  await page.goto("/dashboard")
  await page.getByRole("link", { name: "1 lead to follow up" }).click()
  await expect(page).toHaveURL(/view=due/)
  await expect(
    page.getByText("Riverside Cafe").filter({ visible: true }),
  ).toBeVisible()
  await expect(
    page.getByText("Ben Foster").filter({ visible: true }),
  ).toHaveCount(0)
})

test("a read-only account sees the board but cannot move cards", async ({
  page,
}) => {
  await signInAs(page, "readonly")
  await page.goto("/leads")
  await expect(column(page, "New").getByText("Hannah Brooks")).toBeVisible()
  await expect(page.locator("article[draggable=true]")).toHaveCount(0)
  await expect(page.getByRole("menuitem")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "New lead" })).toHaveCount(0)
})
