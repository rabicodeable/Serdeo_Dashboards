import { notFound } from "next/navigation"

import { Prefetch } from "@/shared/api/index.server"
import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { settingsQuery } from "../api/settings"
import { isSection } from "../model/sections"
import { SettingsMenu } from "./settings-menu"
import { SettingsView } from "./settings-view"

export const generateMetadata = pageTitle("settings.title")

export async function SettingsPage() {
  await requirePermission("settings.view")
  return <SettingsMenu />
}

export async function SettingsSectionPage({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  await requirePermission("settings.view")
  const { section } = await params
  if (!isSection(section)) notFound()

  return (
    <Prefetch queries={[settingsQuery]}>
      <SettingsView section={section} />
    </Prefetch>
  )
}
