import { expect, type Page } from "@playwright/test"

const password = "Serdeo-demo-1"
const own = { "x-serdeo-client": "web" }

/** Skips the form. auth.spec.ts tests the form itself. */
export async function signInAs(
  page: Page,
  who: "owner" | "readonly" | "admin",
) {
  const { request } = page.context()
  await request.post("/api/auth/sign-in", {
    headers: own,
    data: { email: `${who}@serdeo.example`, password },
  })
  if (who === "admin") {
    await request.post("/api/auth/verify", {
      headers: own,
      data: { code: "123456" },
    })
  }
  const session = await request.get("/api/session")
  expect(session.ok()).toBe(true)
}

export const setLanguage = (page: Page, language: "en" | "ar") =>
  page
    .context()
    .addCookies([
      { name: "locale", value: language, url: "http://localhost:3100" },
    ])

export const setTheme = (page: Page, theme: "light" | "dark") =>
  page
    .context()
    .addCookies([{ name: "theme", value: theme, url: "http://localhost:3100" }])

/** Collects everything the browser complains about, such as blocked scripts. */
export function watchProblems(page: Page) {
  const problems: string[] = []
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()))
  page.on("pageerror", (error) => problems.push(error.message))
  return problems
}

/** The same control can be in the header on a computer and in a bar on a phone. */
export const press = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name }).filter({ visible: true }).first().click()

/** The open window. Messages at the top of the page are not part of it. */
export const openWindow = (page: Page) =>
  page.locator("[data-slot=dialog-content]")
