import {
  customer,
  customerDetails,
  customerList,
  type customerInput,
} from "@serdeo/contracts/customer"
import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { type z } from "zod"

import { api } from "@/shared/api"
import { type ListSearch } from "@/shared/list"

const pathOf = (id: string) => `/customers/${encodeURIComponent(id)}`

export const customerQueries = {
  all: ["customers"],

  list: (search: ListSearch) =>
    queryOptions({
      queryKey: ["customers", "list", search],
      queryFn: ({ signal }) =>
        api(customerList, "/customers", { search, signal }),
      placeholderData: keepPreviousData,
    }),

  details: (id: string) =>
    queryOptions({
      queryKey: ["customers", "details", id],
      queryFn: ({ signal }) => api(customerDetails, pathOf(id), { signal }),
    }),
}

/** Adds a customer, or changes one when there is an ID. */
export const saveCustomer = (
  body: z.output<typeof customerInput>,
  id?: string,
) =>
  id
    ? api(customer, pathOf(id), { method: "PATCH", body })
    : api(customer, "/customers", { body })
