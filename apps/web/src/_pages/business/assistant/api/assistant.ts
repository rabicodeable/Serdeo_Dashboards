import {
  assistant,
  testAnswer,
  type Assistant,
  type AssistantForm,
} from "@serdeo/contracts/assistant"
import { queryOptions, useQueryClient } from "@tanstack/react-query"

import { api } from "@/shared/api"

export const assistantQuery = queryOptions({
  queryKey: ["assistant"],
  queryFn: ({ signal }) => api(assistant, "/assistant", { signal }),
})

export const saveAssistant = (form: AssistantForm, body: unknown) =>
  api(assistant, `/assistant/${form}`, { method: "PATCH", body })

export const switchAssistant = (active: boolean) =>
  api(assistant, "/assistant/switch", { body: { active } })

export const testAssistant = (text: string) =>
  api(testAnswer, "/assistant/test", { body: { text } })

export function useStoreAssistant() {
  const cache = useQueryClient()
  return (updated: Assistant) =>
    cache.setQueryData(assistantQuery.queryKey, updated)
}
