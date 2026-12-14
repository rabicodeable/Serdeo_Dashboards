"use client"

import { cn } from "cn"
import {
  type Notification,
  type NotificationKind,
} from "@serdeo/contracts/notification"
import { type Route } from "next"
import Link from "next/link"
import { useTranslations } from "next-intl"

import {
  BusinessIcon,
  CalendarIcon,
  ErrorIcon,
  HelpIcon,
  LeadsIcon,
  MarketingIcon,
  MoneyIcon,
  PhotoIcon,
  QuoteIcon,
  WhatsAppIcon,
} from "@serdeo/ui/icons"
import { type Icon } from "@serdeo/ui/lib/create-icon"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

const looks: Record<NotificationKind, [Icon, string]> = {
  booking: [CalendarIcon, "bg-blue-soft text-blue-ink"],
  "job-done": [PhotoIcon, "bg-violet-soft text-violet-ink"],
  "quote-approved": [QuoteIcon, "bg-accent text-primary"],
  payment: [MoneyIcon, "bg-green-soft text-green-ink"],
  "payment-failed": [ErrorIcon, "bg-red-soft text-destructive"],
  message: [WhatsAppIcon, "bg-green-soft text-green-ink"],
  lead: [LeadsIcon, "bg-amber-soft text-amber-ink"],
  review: [MarketingIcon, "bg-amber-soft text-amber-ink"],
  "business-joined": [BusinessIcon, "bg-accent text-primary"],
  ticket: [HelpIcon, "bg-blue-soft text-blue-ink"],
  "billing-failed": [ErrorIcon, "bg-red-soft text-destructive"],
}

/** The page a notification opens. Built here, never taken from the API. */
const linkOf = ({ kind, ref }: Notification) =>
  ({
    booking: routes.job(ref),
    "job-done": routes.job(ref),
    "quote-approved": routes.quote(ref),
    payment: routes.invoice(ref),
    "payment-failed": routes.invoice(ref),
    message: `${routes.inbox}?chat=${encodeURIComponent(ref)}` as Route,
    lead: routes.leads,
    review: routes.reviews,
    "business-joined": routes.business(ref),
    ticket: routes.ticket(ref),
    "billing-failed": routes.business(ref),
  })[kind]

export function NotificationRow({
  item,
  onOpen,
}: {
  item: Notification
  onOpen: (item: Notification) => void
}) {
  const t = useTranslations("notifications")
  const format = useFormat()
  const [Glyph, colours] = looks[item.kind]

  return (
    <Link
      href={linkOf(item)}
      onClick={() => onOpen(item)}
      className="relative flex items-start gap-3 px-4 py-3 transition-colors outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full",
          colours,
        )}
      >
        <Glyph className="size-4.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block", !item.read && "font-semibold")}>
          {t(`kinds.${item.kind}`, {
            subject: item.subject,
            amount: item.amount
              ? format.money(item.amount.value, item.amount.currency)
              : "",
          })}
        </span>
        <time
          dateTime={item.at}
          suppressHydrationWarning
          className="text-[0.8125rem] text-muted-foreground"
        >
          {format.ago(item.at)}
        </time>
      </span>
      {!item.read && (
        <span className="mt-2 size-2 shrink-0 rounded-full bg-primary">
          <span className="sr-only">{t("unread")}</span>
        </span>
      )}
    </Link>
  )
}
