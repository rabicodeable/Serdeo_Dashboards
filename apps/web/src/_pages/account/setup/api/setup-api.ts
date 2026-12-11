import { setup, type setupForms, type SetupStep } from "@serdeo/contracts/setup"
import { queryOptions } from "@tanstack/react-query"
import { type z } from "zod"

import { api } from "@/shared/api"

export const setupQuery = queryOptions({
  queryKey: ["setup"],
  queryFn: ({ signal }) => api(setup, "/setup", { signal }),
})

/** Saves one step. The answer says which step comes next. */
export const saveStep = <S extends SetupStep>(
  step: S,
  body: z.output<(typeof setupForms)[S]>,
) => api(setup, `/setup/${step}`, { method: "PATCH", body })
