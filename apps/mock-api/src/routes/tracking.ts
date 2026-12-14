import { Hono } from "hono"

import { trackingOf } from "../data/tracking"
import { allow, type Env } from "../http"

/** The live map. The real API answers from the latest pings of each phone. */
export const trackingRoutes = new Hono<Env>().get(
  "/tracking",
  allow("tracking.view"),
  (c) => c.json(trackingOf(c.get("session").workspace)),
)
