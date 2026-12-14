import { Hono } from "hono"

import { onError, Problem, type Env } from "./http"
import { authRoutes } from "./routes/auth"
import { billingRoutes } from "./routes/billing"
import { customerLinkRoutes } from "./routes/customer-link"
import { catalogRoutes } from "./routes/catalog"
import { customerRoutes } from "./routes/customers"
import { dashboardRoutes } from "./routes/dashboard"
import { growthRoutes } from "./routes/growth"
import { jobRoutes } from "./routes/jobs"
import { officeRoutes } from "./routes/office"
import { operationsRoutes } from "./routes/operations"
import { photoRoutes } from "./routes/photos"
import { notificationRoutes } from "./routes/notifications"
import { trackingRoutes } from "./routes/tracking"
import { platformRoutes } from "./routes/platform"
import { setupRoutes } from "./routes/setup"
import { supportRoutes } from "./routes/support"
import { talkRoutes } from "./routes/talk"

/** The same addresses and answers the real API will have. Data lives in memory. */
export const createApp = ({ delay = 0 } = {}) =>
  new Hono<Env>()
    .use(async (_, next) => {
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay))
      await next()
    })
    // Every change, signed in or not, must come from the app itself as JSON.
    // Another website can post a plain form, but it cannot add this header
    .use(async (c, next) => {
      const type = c.req.header("content-type")
      const changes = !["GET", "HEAD", "OPTIONS"].includes(c.req.method)
      // Stands in for Stripe or Tap, which post their own payment form
      const provider = c.req.path.startsWith("/public/checkout/")
      const own =
        c.req.header("x-serdeo-client") === "web" &&
        (!type || type.startsWith("application/json"))
      if (changes && !provider && !own) throw new Problem("forbidden")
      await next()
    })
    .onError(onError)
    .get("/health", (c) => c.json({ ok: true }))
    .route("/", authRoutes)
    .route("/", catalogRoutes)
    .route("/", dashboardRoutes)
    .route("/", platformRoutes)
    .route("/", billingRoutes)
    .route("/", officeRoutes)
    .route("/", talkRoutes)
    .route("/", growthRoutes)
    .route("/", supportRoutes)
    .route("/", setupRoutes)
    .route("/", notificationRoutes)
    .route("/", trackingRoutes)
    .route("/platform", operationsRoutes)
    .route("/public", customerLinkRoutes)
    .route("/customers", customerRoutes)
    .route("/jobs", jobRoutes)
    .route("/photos", photoRoutes)
