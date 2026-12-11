import { job, jobDetails, jobList, slots } from "@serdeo/contracts/job"
import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { z } from "zod"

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

  /** All visits of seven days. */
  week: (from: string) =>
    queryOptions({
      queryKey: ["jobs", "week", from],
      queryFn: ({ signal }) =>
        api(z.array(job), "/jobs/week", { search: { from }, signal }),
      placeholderData: keepPreviousData,
    }),

  slots: (serviceId: string, date: string, jobId = "") =>
    queryOptions({
      queryKey: ["jobs", "slots", serviceId, date, jobId],
      queryFn: ({ signal }) =>
        api(slots, "/availability", {
          search: { serviceId, date, jobId },
          signal,
        }),
      enabled: Boolean(serviceId && date),
      // Someone else may book at any moment
      staleTime: 0,
    }),
}
