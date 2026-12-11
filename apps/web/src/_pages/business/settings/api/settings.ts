import { settings, type SettingsForm } from "@serdeo/contracts/settings"
import { queryOptions, useQueryClient } from "@tanstack/react-query"

import { api } from "@/shared/api"

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: ({ signal }) => api(settings, "/settings", { signal }),
})

export const saveSettings = (form: SettingsForm, body: unknown) =>
  api(settings, `/settings/${form}`, { method: "PATCH", body })

/** Everything that is not a form: connections, plan, password, devices. */
export const changeSettings = (path: string, body: unknown = {}) =>
  api(settings, `/settings/${path}`, { body })

/** Every answer holds all settings, so the page shows the new state at once. */
export function useStoreSettings() {
  const cache = useQueryClient()
  return (updated: Awaited<ReturnType<typeof saveSettings>>) => {
    cache.setQueryData(settingsQuery.queryKey, updated)
    void cache.invalidateQueries()
  }
}
