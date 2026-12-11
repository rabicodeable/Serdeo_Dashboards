import { expect, test, type Page } from "@playwright/test"

import { press, signInAs } from "./support"

const own = { "x-serdeo-client": "web" }

/** A new owner, straight after the email code. */
async function signUp(page: Page) {
  const { request } = page.context()
  await request.post("/api/auth/sign-up", {
    headers: own,
    data: {
      name: "Lina Haddad",
      business: "Haddad Home Services",
      email: `lina${Date.now()}${Math.random()}@example.com`,
      password: "Serdeo-demo-1",
    },
  })
  await request.post("/api/auth/verify", {
    headers: own,
    data: { code: "123456" },
  })
}

test("a new business is set up step by step, and the home page follows", async ({
  page,
}) => {
  await signUp(page)
  await page.goto("/setup")

  await press(page, "Continue")
  await expect(page.getByText("Choose at least one.")).toBeVisible()
  await expect(page.getByText("Fill in this field.")).toBeVisible()
  await page.getByRole("checkbox", { name: "Heating and cooling" }).click()
  await page.getByLabel("City").fill("Kuwait City")
  await page.getByLabel("Country").click()
  await page.getByRole("option", { name: "Kuwait" }).click()
  await expect(page.getByText("Prices will be in KWD")).toBeVisible()
  await press(page, "Continue")

  // Services of the trade are suggested. Each one needs a price
  await expect(page.getByText("What do you offer?")).toBeVisible()
  await expect(page.getByRole("textbox", { name: "Service" })).toHaveCount(5)
  await press(page, "Continue")
  await expect(page.getByText("Fill in this field.").first()).toBeVisible()
  const prices = page.getByLabel("Price", { exact: true })
  for (const price of await prices.all()) {
    if (await price.isEnabled()) await price.fill("12.500")
  }
  await press(page, "Continue")

  // Closing every day is not allowed
  await expect(page.getByText("When are you open?")).toBeVisible()
  for (const day of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]) {
    await page.getByRole("switch", { name: day }).click()
  }
  await press(page, "Continue")
  await expect(page.getByText("Open on at least one day.")).toBeVisible()
  await page.getByRole("switch", { name: "Sunday" }).click()
  await press(page, "Continue")

  await press(page, "Skip for now")
  await expect(page.getByText("Your account is ready")).toBeVisible()
  await page.getByRole("link", { name: "Open my dashboard" }).click()
  await expect(page.getByText("3 of 7 done")).toBeVisible()
  await expect(
    page.getByRole("link", { name: "Import your customers" }),
  ).toBeVisible()

  // Saved steps come back as they were
  await page.goto("/setup?step=services")
  await expect(
    page.getByRole("textbox", { name: "Service" }).first(),
  ).toHaveValue("AC maintenance")
  await page.goto("/services")
  await expect(
    page.getByText("Gas refill").filter({ visible: true }),
  ).toBeVisible()
})

test("customers are imported from a file, with a reason for each row left out", async ({
  page,
}) => {
  await signInAs(page, "owner")
  await page.goto("/customers")
  await page.getByRole("link", { name: "Import" }).first().click()

  await page.getByLabel("Choose a file").setInputFiles({
    name: "customers.xlsx",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("x"),
  })
  await expect(page.getByText("Choose a CSV file.")).toBeVisible()

  await page.getByLabel("Choose a file").setInputFiles({
    name: "customers.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      [
        "Full name;Mobile;E-mail;Street",
        "Nora Price;512 555 0161;nora@example.com;4 Elm St",
        // Olivia Bennett is already a customer
        "Olivia B.;+1 (512) 555-0121;olivia.b@example.com;",
        ";512 555 0162;;",
        "Bad Mail;512 555 0163;bad@;",
        "Nora Again;5125550161;;",
      ].join("\n"),
    ),
  })

  await expect(page.getByText("Which column is which?")).toBeVisible()
  await expect(page.getByLabel("Phone")).toHaveText(/Mobile/)
  await press(page, "Check 5 rows")

  await expect(
    page.getByText("The name is missing").filter({ visible: true }),
  ).toBeVisible()
  await expect(
    page.getByText("The email is not valid").filter({ visible: true }),
  ).toBeVisible()
  await expect(
    page.getByText("Same phone as a row above").filter({ visible: true }),
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Import 1 customer" }),
  ).toBeVisible()
  await page.getByRole("button", { name: "Update their details" }).click()
  await press(page, "Import 2 customers")

  await expect(
    page.getByText("1 added, 1 updated, 3 not imported."),
  ).toBeVisible()
  await page.getByRole("link", { name: "View customers" }).click()
  await page.getByPlaceholder(/Search/).fill("Nora Price")
  await expect(page.getByRole("link", { name: "Nora Price" })).toBeVisible()
})
