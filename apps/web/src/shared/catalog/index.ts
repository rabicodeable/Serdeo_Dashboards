import { customerOption, service, technician } from "@serdeo/contracts/catalog"
import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"

import { api } from "@/shared/api"

/** Short lists that fill dropdowns and filters on many pages. */
export const catalogQueries = {
  services: queryOptions({
    queryKey: ["services", "options"],
    queryFn: ({ signal }) =>
      api(z.array(service), "/services/options", { signal }),
  }),
  technicians: queryOptions({
    queryKey: ["technicians", "options"],
    queryFn: ({ signal }) =>
      api(z.array(technician), "/technicians/options", { signal }),
  }),
  customers: queryOptions({
    queryKey: ["customers", "options"],
    queryFn: ({ signal }) =>
      api(z.array(customerOption), "/customers/options", { signal }),
  }),
}
