import { expect, test } from "@playwright/test"

import { openWindow, press, signInAs } from "./support"

test.beforeEach(({ page }) => signInAs(page, "owner"))

test("answering a chat takes it over from the assistant", async ({ page }) => {
  await page.goto("/inbox")
  await page.getByRole("button", { name: /Layla Haddad/ }).click()
  const chat = page.getByRole("region", { name: "Layla Haddad" })
  await chat
    .getByRole("textbox", { name: "Write a message" })
    .fill("On our way")
  await chat.getByRole("button", { name: "Send" }).click()
  await expect(chat.getByText("You took over")).toBeVisible()
  await expect(chat.getByText("On our way")).toBeVisible()

  await chat.getByRole("button", { name: "Private note" }).click()
  await chat.getByRole("textbox").fill("Has a dog")
  await chat.getByRole("button", { name: "Add note" }).click()
  await expect(chat.getByText("Has a dog")).toBeVisible()

  await chat.getByRole("button", { name: "More actions" }).click()
  await page.getByRole("menuitem", { name: "Let the assistant" }).click()
  await expect(chat.getByText("The assistant answers again")).toBeVisible()
})

test("after 24 hours only a ready message can be sent", async ({ page }) => {
  await page.goto("/inbox?chat=4")
  const chat = page.getByRole("region", { name: "Harper Dental Clinic" })
  await expect(chat.getByText("only allows approved messages")).toBeVisible()
  await chat.getByRole("combobox").click()
  await page.getByRole("option", { name: "Do you still need help?" }).click()
  await chat.getByRole("button", { name: "Send" }).click()
  await expect(chat.getByText("Reply here and we will")).toBeVisible()
})

test("a website visitor becomes a lead", async ({ page }) => {
  await page.goto("/inbox?chat=3")
  const chat = page.getByRole("region", { name: "Hannah Cole" })
  await chat.getByRole("button", { name: "More actions" }).click()
  await page.getByRole("menuitem", { name: "Save as lead" }).click()
  await expect(page.getByText("find this person in Leads")).toBeVisible()
  await page.goto("/leads")
  await expect(
    page.getByText("Hannah Cole").filter({ visible: true }),
  ).toBeVisible()
})

test("the assistant is taught, tested and switched off", async ({ page }) => {
  await page.goto("/assistant?tab=questions")
  await press(page, "Add a question")
  await press(page, "Save changes")
  await expect(page.getByText("Fill in this field.")).toHaveCount(2)
  await page
    .getByLabel("Question", { exact: true })
    .last()
    .fill("Is parking free?")
  await page
    .getByLabel("Answer")
    .last()
    .fill("Parking is free behind the shop.")
  await press(page, "Save changes")
  await expect(page.getByText("Changes are saved")).toBeVisible()

  await press(page, "Test")
  await page.getByRole("textbox", { name: "Ask something" }).fill("parking?")
  await press(page, "Send")
  await expect(page.getByText("free behind the shop")).toBeVisible()

  await press(page, "Website")
  await page.getByLabel("Your websites").fill("not a site")
  await press(page, "Save changes")
  await expect(page.getByText("one address on each line")).toBeVisible()

  await page.getByRole("switch", { name: "AI assistant" }).click()
  await openWindow(page).getByRole("button", { name: "Turn off" }).click()
  await expect(page.getByText("The assistant is off")).toBeVisible()
})

test("a smaller plan locks the inbox and the assistant", async ({ page }) => {
  await page.goto("/settings/plan")
  await press(page, "Choose Starter")
  await openWindow(page).getByRole("button", { name: "Change plan" }).click()
  await expect(page.getByText("You are now on Starter")).toBeVisible()
  for (const path of ["/inbox", "/assistant"]) {
    await page.goto(path)
    await expect(page.getByRole("link", { name: "See plans" })).toBeVisible()
  }
  expect((await page.request.get("/api/inbox")).status()).toBe(403)
})
