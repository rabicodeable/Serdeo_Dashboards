import { expect, test } from "@playwright/test"

import { press, signInAs } from "./support"

test("a signed-out person signs in and returns to the page they wanted", async ({
  page,
}) => {
  await page.goto("/jobs?view=check")
  await expect(page).toHaveURL(/\/sign-in\?next=/)

  await page.getByLabel("Email").fill("owner@serdeo.example")
  await page.getByLabel("Password", { exact: true }).fill("wrong-password-1")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Wrong email or password",
  )

  await page.getByLabel("Password", { exact: true }).fill("Serdeo-demo-1")
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/jobs\?view=check$/)
})

test("an empty form names every missing field and starts at the first", async ({
  page,
}) => {
  await page.goto("/sign-up")
  await press(page, "Create account")
  await expect(page.getByText("Fill in this field.")).toHaveCount(4)
  await expect(page.getByLabel("Your name")).toBeFocused()

  await page.getByLabel("Password", { exact: true }).fill("onlyletters")
  await page.getByLabel("Email").fill("sam@")
  await page.getByLabel("Email").blur()
  await expect(page.getByText("one letter and one number")).toBeVisible()
  await expect(page.getByText("Enter a full email address")).toBeVisible()
})

test("staff need a code from their app", async ({ page }) => {
  await page.goto("/sign-in")
  await press(page, "Super admin")
  await expect(page).toHaveURL(/\/verify/)

  await page.getByLabel("6-digit code").fill("000000")
  await press(page, "Continue")
  await expect(page.getByText("This code is not right")).toBeVisible()

  await page.getByLabel("6-digit code").fill("123456")
  await press(page, "Continue")
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible()
})

test("a new owner signs up, starts empty, and can reset the password", async ({
  page,
}, { project }) => {
  const email = `new-${project.name}-${Date.now()}@mail.example`
  await page.goto("/sign-up")
  await page.getByLabel("Your name").fill("Rosa Diaz")
  await page.getByLabel("Business name").fill("Diaz Cleaning")
  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Password", { exact: true }).fill("first-pass-1")
  await press(page, "Create account")
  await page.getByLabel("6-digit code").fill("123456")
  await press(page, "Continue")
  // A new business is taken to the set-up steps, and may leave them for later
  await expect(page.getByText("Tell us about your business")).toBeVisible()
  await page.getByRole("link", { name: "Finish later" }).click()
  await expect(page.getByRole("heading", { name: "Hello, Rosa" })).toBeVisible()
  await expect(page.getByText("0 of 7 done")).toBeVisible()
  await page.goto("/jobs")
  await expect(page.getByText("No jobs yet")).toBeVisible()

  // Leave the app first, so its background checks cannot redirect the next page
  await page.goto("about:blank")
  await page.context().clearCookies()
  await page.goto("/forgot-password")
  await page.getByLabel("Email").fill(email)
  await press(page, "Send code")
  await page.getByLabel("6-digit code").fill("123456")
  await page.getByLabel("New password").fill("second-pass-2")
  await press(page, "Save password")
  await expect(page.getByText("Password changed")).toBeVisible()

  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Password", { exact: true }).fill("second-pass-2")
  await press(page, /^Sign in$/)
  await expect(page.getByRole("heading", { name: "Hello, Rosa" })).toBeVisible()
})

test("Google opens the business dashboard", async ({ page }) => {
  await page.goto("/sign-in")
  await press(page, "Continue with Google")
  await expect(page.getByRole("heading", { name: "Hello, Sam" })).toBeVisible()
})

test("sign out closes the session, also for old tabs", async ({ page }, {
  project,
}) => {
  await signInAs(page, "owner")
  await page.goto("/dashboard")
  await press(page, project.name === "phone" ? "More" : /Sam Carter/)
  await page
    .getByRole(project.name === "phone" ? "button" : "menuitem", {
      name: "Sign out",
    })
    .click()
  await expect(page).toHaveURL(/\/sign-in/)
  await page.goto("/jobs")
  await expect(page).toHaveURL(/\/sign-in/)
})

test("the language is remembered", async ({ page }) => {
  await page.goto("/sign-in")
  await press(page, "العربية")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("lang", "ar")
})

test("each person sees only their own dashboard", async ({ page }) => {
  await signInAs(page, "owner")
  await page.goto("/admin/businesses")
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible()
})

test("a read-only account can look but not change", async ({ page }) => {
  await signInAs(page, "readonly")
  await page.goto("/jobs/580")
  await expect(page.getByText("Your subscription has ended")).toBeVisible()
  await expect(page.getByRole("button", { name: /Approve/ })).toHaveCount(0)
})
