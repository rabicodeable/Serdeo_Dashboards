import {
  businessDetails,
  businessList,
  platformOverview,
} from "@serdeo/contracts/platform"
import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"
import { type ListSearch } from "@/shared/list"

export const businessQueries = {
  all: ["businesses"],

  overview: queryOptions({
    queryKey: ["businesses", "overview"],
    queryFn: ({ signal }) => api(platformOverview, "/overview", { signal }),
  }),

  list: (search: ListSearch) =>
    queryOptions({
      queryKey: ["businesses", "list", search],
      queryFn: ({ signal }) =>
        api(businessList, "/businesses", { search, signal }),
      placeholderData: keepPreviousData,
    }),

  details: (id: string) =>
    queryOptions({
      queryKey: ["businesses", "details", id],
      queryFn: ({ signal }) =>
        api(businessDetails, `/businesses/${encodeURIComponent(id)}`, {
          signal,
        }),
    }),
}
