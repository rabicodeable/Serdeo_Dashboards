import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { type z } from "zod"

import { api } from "@/shared/api"
import { type ListSearch } from "./use-list-state"

/** `listQuery("invoices", invoiceList)(search)` reads one page of `/invoices`. */
export const listQuery =
  <T extends z.ZodType>(name: string, schema: T) =>
  (search: ListSearch) =>
    queryOptions({
      queryKey: [name, "list", search],
      queryFn: ({ signal }) => api(schema, `/${name}`, { search, signal }),
      placeholderData: keepPreviousData,
    })
