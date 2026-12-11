import "server-only"

import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
  type FetchQueryOptions,
} from "@tanstack/react-query"
import { notFound } from "next/navigation"
import { type ReactNode } from "react"

import { errorCode } from "./client"

/**
 * Loads data on the server and hands it to the browser, so a page arrives filled.
 * If it fails, the browser tries again and shows the error with a "Try again" button.
 */
export async function Prefetch({
  queries,
  children,
}: {
  queries: FetchQueryOptions<any, any, any, any>[] // eslint-disable-line @typescript-eslint/no-explicit-any -- each query has its own types
  children: ReactNode
}) {
  const client = new QueryClient()
  const results = await Promise.allSettled(
    queries.map((query) => client.fetchQuery(query)),
  )
  const missing = results.some(
    (result) =>
      result.status === "rejected" && errorCode(result.reason) === "not-found",
  )
  if (missing) notFound()

  return (
    <HydrationBoundary state={dehydrate(client)}>{children}</HydrationBoundary>
  )
}
