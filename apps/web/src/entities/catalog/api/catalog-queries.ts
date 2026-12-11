import { customerOption, service, technician } from "@serdeo/contracts/catalog"
import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"

import { api } from "@/shared/api"

/** Short lists that fill dropdowns and filters. */
export const catalogQueries = {
  services: queryOptions({
    queryKey: ["services", "options"],
    queryFn: ({ signal }) => api(z.array(service), "/services", { signal }),
  }),
  technicians: queryOptions({
    queryKey: ["technicians", "options"],
    queryFn: ({ signal }) =>
      api(z.array(technician), "/technicians", { signal }),
  }),
  customers: queryOptions({
    queryKey: ["customers", "options"],
    queryFn: ({ signal }) =>
      api(z.array(customerOption), "/customers/options", { signal }),
  }),
}
