import { jobDetails, jobList, slots } from "@serdeo/contracts/job"
import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import { api } from "@/shared/api"
import { type ListSearch } from "@/shared/list"

export const jobQueries = {
  all: ["jobs"],

  list: (search: ListSearch) =>
    queryOptions({
      queryKey: ["jobs", "list", search],
      queryFn: ({ signal }) => api(jobList, "/jobs", { search, signal }),
      placeholderData: keepPreviousData,
    }),

  details: (id: string) =>
    queryOptions({
      queryKey: ["jobs", "details", id],
      queryFn: ({ signal }) =>
        api(jobDetails, `/jobs/${encodeURIComponent(id)}`, { signal }),
    }),

  slots: (serviceId: string, date: string) =>
    queryOptions({
      queryKey: ["jobs", "slots", serviceId, date],
      queryFn: ({ signal }) =>
        api(slots, "/availability", { search: { serviceId, date }, signal }),
      enabled: Boolean(serviceId && date),
      // Someone else may book at any moment
      staleTime: 0,
    }),
}
