"use client"

import { useTranslations } from "next-intl"
import { type ComponentProps } from "react"

import { BarList } from "@serdeo/ui/patterns/bar-list"
import { Section } from "@serdeo/ui/patterns/section"

/** A titled card with bars, or one line when there is nothing to compare. */
export function FigureBars({
  title,
  ...bars
}: { title: string } & ComponentProps<typeof BarList>) {
  const t = useTranslations("reports")

  return (
    <Section title={title}>
      {bars.items.length ? (
        <BarList {...bars} />
      ) : (
        <p className="text-muted-foreground">{t("nothing")}</p>
      )}
    </Section>
  )
}
