"use client"

import { useTranslations } from "next-intl"
import Link from "next/link"

import { Card, CardContent } from "@serdeo/ui/components/card"
import {
  ChevronRightIcon,
  CustomersIcon,
  PaymentIcon,
  SuccessIcon,
  TeamIcon,
} from "@serdeo/ui/icons"
import { routes } from "@/shared/routes"
import { LinkButton } from "@/shared/ui"

const next = [
  { id: "customers", icon: CustomersIcon, href: routes.importCustomers },
  { id: "team", icon: TeamIcon, href: routes.team },
  { id: "payments", icon: PaymentIcon, href: routes.setting("connections") },
] as const

export function DoneStep() {
  const t = useTranslations("setup")

  return (
    <Card className="mt-2">
      <CardContent className="flex flex-col items-center gap-6 py-6 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-accent text-primary">
          <SuccessIcon className="size-8" />
        </span>
        <div className="flex max-w-md flex-col gap-2">
          <h1 className="text-xl font-semibold tracking-tight md:text-2xl rtl:tracking-normal">
            {t("done.title")}
          </h1>
          <p className="text-muted-foreground">{t("done.description")}</p>
        </div>
        <ul className="grid w-full gap-3 text-start sm:grid-cols-3">
          {next.map(({ id, icon: Glyph, href }) => (
            <li key={id}>
              <Link
                href={href}
                className="flex h-full items-center gap-3 rounded-xl border p-4 font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Glyph className="size-5 shrink-0 text-primary" />
                <span className="flex-1">{t(`checklist.items.${id}`)}</span>
                <ChevronRightIcon className="size-4 text-muted-foreground rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
        <LinkButton href={routes.dashboard} className="h-11 px-6">
          {t("done.open")}
        </LinkButton>
      </CardContent>
    </Card>
  )
}
