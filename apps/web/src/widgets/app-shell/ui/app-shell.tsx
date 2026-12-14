"use client"

import { useTranslations } from "next-intl"
import { type ReactNode } from "react"

import { LockIcon } from "@serdeo/ui/icons"
import { CommandMenu } from "@/features/search-everything"
import { useSession } from "@/shared/auth"
import { useNavigation } from "../model/use-navigation"
import { Sidebar } from "./sidebar"
import { TabBar } from "./tab-bar"
import { TopBar } from "./top-bar"
import { ViewingBar } from "./viewing-bar"

/** Side menu from tablet up, a bar at the bottom on phones, like an app. */
export function AppShell({ children }: { children: ReactNode }) {
  const t = useTranslations("shell")
  const { business, viewing } = useSession()
  const { items } = useNavigation()

  return (
    <>
      <a
        href="#content"
        className="fixed start-4 top-4 z-60 -translate-y-20 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:translate-y-0"
      >
        {t("skip")}
      </a>
      <Sidebar />
      <div className="md:ps-18 lg:ps-64">
        <TopBar />
        {business && viewing ? (
          <ViewingBar {...business} until={viewing.until} />
        ) : business?.readOnly ? (
          <p className="flex items-center gap-2.5 bg-amber-soft px-4 py-2.5 font-medium text-amber-ink md:px-8">
            <LockIcon />
            {t("readOnly")}
          </p>
        ) : null}
        <main
          id="content"
          className="mx-auto flex min-h-dvh max-w-7xl flex-col gap-4 px-4 pb-32 md:min-h-[calc(100dvh-4rem)] md:gap-6 md:p-6 lg:p-8"
        >
          {children}
        </main>
      </div>
      <TabBar />
      <CommandMenu pages={items} />
    </>
  )
}
