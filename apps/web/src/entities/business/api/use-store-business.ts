"use client"

import { type BusinessDetails } from "@serdeo/contracts/platform"
import { useQueryClient } from "@tanstack/react-query"

import { businessQueries } from "./business-queries"

/** Shows a changed business right away and reads the lists again. */
export function useStoreBusiness() {
  const cache = useQueryClient()

  return async (updated: BusinessDetails) => {
    await cache.invalidateQueries({ queryKey: businessQueries.all })
    cache.setQueryData(businessQueries.details(updated.id).queryKey, updated)
  }
}
