"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { ChevronRightIcon } from "@serdeo/ui/icons"
import { rowLink } from "@serdeo/ui/patterns/data-table"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { routes } from "@/shared/routes"
import { sections, type Section } from "../model/sections"

/** A list to tap on phones, cards on wider screens. */
export function SettingsMenu() {
  const t = useTranslations("settings")

  return (
    <>
      <PageHeader title={t("title")} />
      <ul className="max-md:-mx-4 max-md:divide-y max-md:border-y max-md:bg-card md:grid md:grid-cols-2 md:gap-4 xl:grid-cols-3">
        {(Object.keys(sections) as Section[]).map((id) => {
          const Glyph = sections[id]
          return (
            <li key={id}>
              <Card className="relative h-full flex-row items-center gap-4 p-4 transition-shadow max-md:rounded-none max-md:shadow-none max-md:ring-0 md:p-5 md:hover:shadow-md">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                  <Glyph className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <Link href={routes.setting(id)} className={rowLink}>
                    {t(`${id}.title`)}
                  </Link>
                  <span className="block text-[0.8125rem] text-muted-foreground">
                    {t(`${id}.text`)}
                  </span>
                </span>
                <ChevronRightIcon className="size-4 text-muted-foreground" />
              </Card>
            </li>
          )
        })}
      </ul>
    </>
  )
}
