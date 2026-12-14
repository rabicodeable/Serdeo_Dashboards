import { defineConfig, devices } from "@playwright/test"

const api = "http://localhost:4100"
const baseURL = "http://localhost:3100"

/** Runs the real production build against the sample-data API. Both have their own ports. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  // Two browsers leave room for the servers on a laptop with four cores
  workers: 2,
  expect: { timeout: 10_000 },
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL,
    channel: "chrome",
    trace: "retain-on-failure",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "phone", use: devices["Pixel 7"] },
  ],
  webServer: [
    {
      command: "pnpm --filter mock-api start",
      url: `${api}/health`,
      env: { PORT: "4100", MOCK_DELAY: "0" },
    },
    {
      command: "pnpm start --port 3100",
      url: `${baseURL}/sign-in`,
      // No map token: tests never call Mapbox over the internet
      env: { API_URL: api, DEMO: "1", MAPBOX_TOKEN: "" },
    },
  ],
})
