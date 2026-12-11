"use client"

import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"
import { useState, type ReactNode } from "react"

import { routes } from "@/shared/routes"
import { errorCode } from "./client"

/** Problems that a second try can solve. */
const temporary = ["offline", "server"]

const createQueryClient = () =>
  new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        // The session ended while the page was open
        if (errorCode(error) !== "unauthenticated") return
        const here = window.location.pathname + window.location.search
        window.location.assign(
          `${routes.signIn}?next=${encodeURIComponent(here)}`,
        )
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (count, error) =>
          count < 2 && temporary.includes(errorCode(error)),
      },
    },
  })

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient)
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
