import { afterEach, expect, it, vi } from "vitest"
import { z } from "zod"

import { api } from "./client"

const answer = (body: unknown, status = 200) => {
  const request = vi.fn<typeof fetch>(() =>
    Promise.resolve(Response.json(body, { status })),
  )
  vi.stubGlobal("fetch", request)
  return request
}

afterEach(() => vi.unstubAllGlobals())

it("sends lists as repeated values and marks its requests", async () => {
  const request = answer({ ok: true })
  await api(z.object({ ok: z.boolean() }), "/jobs", {
    search: { q: "a&b", status: ["review", "closed"] },
  })
  const [url, options] = request.mock.calls[0] ?? []
  expect(url).toBe("/api/jobs?q=a%26b&status=review&status=closed")
  expect(options).toMatchObject({
    method: "GET",
    headers: { "x-serdeo-client": "web" },
  })
})

it("turns a failed answer into its code", async () => {
  answer({ code: "time-taken" }, 409)
  await expect(api(z.unknown(), "/jobs", { body: {} })).rejects.toMatchObject({
    code: "time-taken",
  })
  answer("<html>", 502)
  await expect(api(z.unknown(), "/jobs")).rejects.toMatchObject({
    code: "server",
  })
})

it("says when there is no connection", async () => {
  vi.stubGlobal("fetch", () => Promise.reject(new TypeError("failed")))
  await expect(api(z.unknown(), "/jobs")).rejects.toMatchObject({
    code: "offline",
  })
})

it("refuses an answer that does not match the contract", async () => {
  answer({ total: "12" })
  await expect(
    api(z.object({ total: z.number() }), "/jobs"),
  ).rejects.toThrowError()
})
