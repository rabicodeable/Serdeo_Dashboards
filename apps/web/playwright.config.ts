import { defineConfig, devices } from "@playwright/test"

const baseURL = "http://localhost:3100"

export default defineConfig({
  testDir: "e2e",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "phone", use: devices["Pixel 7"] },
  ],
  webServer: {
    command: "pnpm start --port 3100",
    url: baseURL,
    env: { COMPONENT_PAGE: "1" },
  },
})
