"use client"

import { type Dashboard } from "@serdeo/contracts/dashboard"
import Link from "next/link"
import { useTranslations } from "next-intl"

import {
  CalendarIcon,
  ChevronRightIcon,
  LeadsIcon,
  PaymentIcon,
  PhotoIcon,
  SuccessIcon,
} from "@serdeo/ui/icons"
import { rowLink } from "@serdeo/ui/patterns/data-table"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

/** The few things only the owner can move forward. */
export function Attention({ data }: { data: Dashboard }) {
  const t = useTranslations("dashboard")
  const format = useFormat()

  const items = [
    {
      count: data.toCheck,
      icon: PhotoIcon,
      href: `${routes.jobs}?view=check`,
      title: "checkWork",
      note: t("checkWorkNote"),
    },
    {
      count: data.toConfirm,
      icon: CalendarIcon,
      href: `${routes.jobs}?status=awaiting`,
      title: "confirm",
      note: t("confirmNote"),
    },
    {
      count: data.followUps,
      icon: LeadsIcon,
      href: `${routes.leads}?layout=list&view=due`,
      title: "followUps",
      note: t("followUpsNote"),
    },
    {
      count: data.unpaid.count,
      icon: PaymentIcon,
      href: `${routes.jobs}?view=unpaid`,
      title: "collect",
      note: t("collectNote", {
        amount: format.money(data.unpaid.amount, data.currency),
      }),
    },
  ] as const
  const open = items.filter(({ count }) => count > 0)

  if (!open.length) {
    return (
      <StateMessage
        icon={SuccessIcon}
        title={t("allDone")}
        description={t("allDoneNote")}
      />
    )
  }

  return (
    <ul className="-my-3 divide-y">
      {open.map(({ icon: Glyph, title, count, href, note }) => (
        <li key={title} className="relative flex items-center gap-3 py-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-soft text-amber-ink">
            <Glyph />
          </span>
          <span className="min-w-0 flex-1">
            <Link href={href} className={rowLink}>
              {t(title, { count })}
            </Link>
            <span className="block text-[0.8125rem] text-muted-foreground">
              {note}
            </span>
          </span>
          <ChevronRightIcon className="size-4 text-muted-foreground" />
        </li>
      ))}
    </ul>
  )
}
