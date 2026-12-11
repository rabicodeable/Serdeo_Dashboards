"use client"

import { type Assistant } from "@serdeo/contracts/assistant"
import { useQuery } from "@tanstack/react-query"
import { parseAsStringLiteral, useQueryState } from "nuqs"
import { useTranslations } from "next-intl"
import { useState, type ComponentType } from "react"

import { Switch } from "@serdeo/ui/components/switch"
import { toast } from "@serdeo/ui/components/toast"
import { ConfirmDialog } from "@serdeo/ui/patterns/confirm-dialog"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { ViewTabs } from "@serdeo/ui/patterns/view-tabs"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { DashboardSkeleton, LoadError } from "@/shared/ui"
import {
  assistantQuery,
  switchAssistant,
  useStoreAssistant,
} from "../api/assistant"
import { Behaviour } from "./behaviour"
import { Overview } from "./overview"
import { Questions } from "./questions"
import { TestChat } from "./test-chat"
import { Website } from "./website"

const tabs = ["overview", "behaviour", "questions", "website", "test"] as const

const views: Record<
  (typeof tabs)[number],
  ComponentType<{ assistant: Assistant }>
> = {
  overview: Overview,
  behaviour: Behaviour,
  questions: Questions,
  website: Website,
  test: TestChat,
}

export function AssistantView() {
  const t = useTranslations("assistant")
  const can = useCan()("assistant.manage")
  const store = useStoreAssistant()
  const assistant = useQuery(assistantQuery)
  const [asking, setAsking] = useState(false)
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(tabs).withDefault("overview"),
  )

  const { mutate, mutateAsync, isPending } = useAction({
    mutationFn: switchAssistant,
    onSuccess: (updated) => {
      store(updated)
      toast.success({ title: t(updated.on ? "isOn" : "isOff") })
    },
  })

  if (assistant.isError) return <LoadError query={assistant} />
  if (!assistant.data) return <DashboardSkeleton />
  const { on } = assistant.data
  const View = views[tab]

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("text")}
        actions={
          <span className="flex items-center gap-3">
            <span className="font-medium">{t(on ? "on" : "off")}</span>
            <Switch
              aria-label={t("title")}
              checked={on}
              disabled={!can || isPending}
              onCheckedChange={(next) =>
                next ? mutate(true) : setAsking(true)
              }
            />
          </span>
        }
      />
      <ViewTabs
        label={t("tabs.label")}
        value={tab}
        onChange={(next) => void setTab(next)}
        options={tabs.map((value) => ({ value, label: t(`tabs.${value}`) }))}
      />
      <View assistant={assistant.data} />
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t("turnOffTitle")}
        description={t("turnOffText")}
        confirmLabel={t("turnOff")}
        destructive
        onConfirm={() => mutateAsync(false)}
      />
    </>
  )
}
