import { searchResults } from "@serdeo/contracts/search"
import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"

export const searchQuery = (q: string) =>
  queryOptions({
    queryKey: ["search", q],
    queryFn: ({ signal }) =>
      api(searchResults, "/search", { search: { q }, signal }),
    enabled: q.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
