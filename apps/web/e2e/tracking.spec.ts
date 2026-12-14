import { expect, test } from "@playwright/test"

import { signInAs } from "./support"

test("the team list shows who is driving, and picks a person on the map", async ({
  page,
}) => {
  await signInAs(page, "owner")
  await page.goto("/tracking")

  const ali = page.getByRole("button", { name: /Ali Hassan/ })
  await expect(ali).toContainText("On the way")
  await expect(ali).toContainText("Marcus Hill")
  await expect(ali).toContainText(/Arrives .+ away/)
  await expect(page.getByRole("button", { name: /Maria Lopez/ })).toContainText(
    "At the job",
  )
  await expect(page.getByRole("button", { name: /Priya Shah/ })).toBeDisabled()
  // The tests run without a Mapbox token
  await expect(
    page.getByText("The map is not available right now"),
  ).toBeVisible()

  await ali.click()
  await expect(ali).toHaveAttribute("aria-pressed", "true")
  await expect(page).toHaveURL(/[?&]t=1/)
  await page.getByRole("button", { name: "Show everyone" }).click()
  await expect(ali).toHaveAttribute("aria-pressed", "false")
  await expect(page).not.toHaveURL(/[?&]t=/)
})

test("a job on the way shows the live map card", async ({ page }) => {
  await signInAs(page, "owner")
  await page.goto("/jobs/582")

  await expect(page.getByText("Ali Hassan is on the way")).toBeVisible()
  await page.getByRole("link", { name: "Open live map" }).click()
  await expect(page).toHaveURL(/\/tracking\?t=1$/)
  await expect(
    page.getByRole("button", { name: /Ali Hassan/ }),
  ).toHaveAttribute("aria-pressed", "true")
})

test("a booked job has no live map card", async ({ page }) => {
  await signInAs(page, "owner")
  await page.goto("/jobs/580")
  await expect(page.getByRole("heading", { name: "J-0580" })).toBeVisible()
  await expect(page.getByText("Open live map")).toHaveCount(0)
})

test("the jobs page and the menu lead to live tracking", async ({ page }, {
  project,
}) => {
  await signInAs(page, "owner")
  await page.goto("/jobs")
  await page.getByRole("link", { name: "Live tracking" }).click()
  await expect(page).toHaveURL(/\/tracking$/)

  if (project.name === "desktop") {
    await page.goto("/dashboard")
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Tracking" })
      .click()
    await expect(page).toHaveURL(/\/tracking$/)
  }
})
