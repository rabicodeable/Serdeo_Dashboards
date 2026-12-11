"use client"

import { type Settings } from "@serdeo/contracts/settings"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { type ComponentType } from "react"

import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { routes } from "@/shared/routes"
import { BackLink, FormSkeleton, LoadError } from "@/shared/ui"
import { settingsQuery } from "../api/settings"
import { type Section } from "../model/sections"
import { Connections } from "./connections"
import { BookingForm, DocumentsForm, HoursForm, ProfileForm } from "./forms"
import { Plan } from "./plan"
import { Security } from "./security"

const views: Record<Section, ComponentType<{ settings: Settings }>> = {
  profile: ProfileForm,
  hours: HoursForm,
  booking: BookingForm,
  documents: DocumentsForm,
  connections: Connections,
  plan: Plan,
  security: Security,
}

export function SettingsView({ section }: { section: Section }) {
  const t = useTranslations("settings")
  const settings = useQuery(settingsQuery)
  const View = views[section]

  if (settings.isError) return <LoadError query={settings} />
  if (!settings.data) return <FormSkeleton />

  return (
    <>
      <PageHeader
        back={<BackLink href={routes.settings} />}
        title={t(`${section}.title`)}
        description={t(`${section}.text`)}
      />
      <div className="flex max-w-3xl flex-col gap-4 md:gap-6">
        <View settings={settings.data} />
      </div>
    </>
  )
}
