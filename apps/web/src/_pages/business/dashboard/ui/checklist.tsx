"use client"

import { type Dashboard } from "@serdeo/contracts/dashboard"
import { useTranslations } from "next-intl"
import Link from "next/link"

import { ChevronRightIcon } from "@serdeo/ui/icons"
import { TickIcon } from "@serdeo/ui/marks"
import { Meter } from "@serdeo/ui/patterns/meter"
import { Section } from "@serdeo/ui/patterns/section"
import { routes } from "@/shared/routes"

const links = {
  business: routes.setup,
  services: routes.services,
  hours: routes.setting("hours"),
  customers: routes.importCustomers,
  team: routes.team,
  payments: routes.setting("connections"),
  whatsapp: routes.setting("connections"),
} satisfies Record<Dashboard["checklist"][number]["id"], string>

/** Stays on the home page until a new business has done every item. */
export function Checklist({ items }: { items: Dashboard["checklist"] }) {
  const t = useTranslations("setup.checklist")
  const done = items.filter((item) => item.done).length
  if (done === items.length) return null

  return (
    <Section title={t("title")}>
      <div className="flex flex-col gap-4">
        <Meter
          label={t("meter")}
          value={done}
          max={items.length}
          note={t("count", { done, total: items.length })}
        />
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ id, done: isDone }) => (
            <li key={id}>
              {isDone ? (
                <span className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-muted-foreground">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <TickIcon className="size-3.5" />
                  </span>
                  <span className="line-through decoration-muted-foreground/40">
                    {t(`items.${id}`)}
                  </span>
                  <span className="sr-only">{t("done")}</span>
                </span>
              ) : (
                <Link
                  href={links[id]}
                  className="flex items-center gap-3 rounded-xl border px-3 py-2.5 font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="size-6 shrink-0 rounded-full border-2 border-dashed border-input" />
                  <span className="flex-1">{t(`items.${id}`)}</span>
                  <ChevronRightIcon className="size-4 text-muted-foreground rtl:rotate-180" />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
