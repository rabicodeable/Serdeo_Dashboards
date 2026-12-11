import { Hono } from "hono"

import { drawPhoto } from "../data/photos"
import { allow, type Env } from "../http"

/** Drawn pictures, so the demo works without anyone's real photos. */
export const photoRoutes = new Hono<Env>().get(
  "/:trade/:kind/:view",
  allow("job.view"),
  (c) => {
    const { trade, kind, view } = c.req.param()
    return c.body(drawPhoto(trade, kind === "after", view === "close"), 200, {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "private, max-age=3600",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'",
    })
  },
)
