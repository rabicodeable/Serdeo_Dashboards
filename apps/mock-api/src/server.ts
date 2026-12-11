import { serve } from "@hono/node-server"

import { createApp } from "./app"

const port = Number(process.env.PORT ?? 4000)
const delay = Number(process.env.MOCK_DELAY ?? 300)

serve({ fetch: createApp({ delay }).fetch, port }, () => {
  console.warn(`Sample data API on http://localhost:${port}`)
})
