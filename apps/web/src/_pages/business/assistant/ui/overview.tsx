"use client"

import { type Assistant } from "@serdeo/contracts/assistant"
import { useTranslations } from "next-intl"

import {
  CalendarIcon,
  LeadsIcon,
  MessageIcon,
  UserIcon,
} from "@serdeo/ui/icons"
import { Meter } from "@serdeo/ui/patterns/meter"
import { Notice } from "@serdeo/ui/patterns/notice"
import { Section } from "@serdeo/ui/patterns/section"
import { StatCard, StatGrid } from "@serdeo/ui/patterns/stat-card"
import { useFormat } from "@/shared/format"

const icons = {
  chats: MessageIcon,
  bookings: CalendarIcon,
  leads: LeadsIcon,
  handedOver: UserIcon,
} as const

export function Overview({
  assistant: { results, credits },
}: {
  assistant: Assistant
}) {
  const t = useTranslations("assistant")
  const format = useFormat()
  const { used, limit } = credits
  const empty = used >= limit

  return (
    <>
      {used >= limit * 0.8 && (
        <Notice
          tone={empty ? "error" : "warning"}
          title={t(empty ? "credits.empty" : "credits.low")}
        >
          {t(empty ? "credits.emptyHelp" : "credits.lowHelp")}
        </Notice>
      )}
      <StatGrid>
        {(Object.keys(icons) as (keyof typeof icons)[]).map((id) => (
          <StatCard
            key={id}
            icon={icons[id]}
            label={t(`results.${id}`)}
            value={format.number(results[id])}
            note={t("results.thisMonth")}
          />
        ))}
      </StatGrid>
      <Section title={t("credits.title")}>
        <Meter
          label={t("credits.label")}
          value={used}
          max={limit}
          note={t("credits.usedOf", { used, limit })}
        />
        <p className="mt-3 text-[0.8125rem] text-muted-foreground">
          {t("credits.help")}
        </p>
      </Section>
    </>
  )
}
