import { requestContext } from "#request-context"
import { problem, type ErrorCode } from "@serdeo/contracts/error"
import { type z } from "zod"

export class ApiError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code)
    this.name = "ApiError"
  }
}

export const errorCode = (error: unknown): ErrorCode =>
  error instanceof ApiError ? error.code : "server"

type SearchValue = string | number | boolean | readonly string[]

type Request = {
  /** Sent as JSON. A request with a body changes something. */
  body?: unknown
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  search?: Record<string, SearchValue>
  signal?: AbortSignal
}

const toSearch = (search: Record<string, SearchValue> = {}) => {
  const pairs = Object.entries(search).flatMap(([key, value]) =>
    (Array.isArray(value) ? value : [value]).map((item) => [key, String(item)]),
  )
  return pairs.length ? `?${new URLSearchParams(pairs).toString()}` : ""
}

const readError = async (response: Response) =>
  problem.safeParse(await response.json().catch(() => null)).data?.code ??
  "server"

/** The one way to reach the API. Every answer is checked against its contract. */
export async function api<T extends z.ZodType>(
  schema: T,
  path: string,
  { body, method = body ? "POST" : "GET", search, signal }: Request = {},
): Promise<z.output<T>> {
  const { baseUrl, headers } = await requestContext()

  const response = await fetch(baseUrl + path + toSearch(search), {
    method,
    cache: "no-store",
    headers: {
      ...headers,
      // Other websites cannot send this, so they cannot act for the user
      "x-serdeo-client": "web",
      ...(body != null && { "Content-Type": "application/json" }),
    },
    body: body == null ? undefined : JSON.stringify(body),
    signal,
  }).catch((error: unknown) => {
    if (signal?.aborted) throw error
    throw new ApiError("offline")
  })

  if (!response.ok) throw new ApiError(await readError(response))
  return schema.parse(await response.json())
}
