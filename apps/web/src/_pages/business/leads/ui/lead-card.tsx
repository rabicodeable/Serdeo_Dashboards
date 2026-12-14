"use client"

import { leadStatuses, type Lead } from "@serdeo/contracts/lead"
import { cn } from "cn"
import { type Route } from "next"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useState } from "react"

import {
  CalendarIcon,
  ChevronRightIcon,
  CustomersIcon,
  EditIcon,
  JobsIcon,
  QuoteIcon,
} from "@serdeo/ui/icons"
import { ActionMenu } from "@serdeo/ui/patterns/action-menu"
import { aboveRowLink, rowLink } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { isOpen } from "../model/status"
import { useReasonLabel } from "./lost-reason"
import { type LeadActions } from "./use-lead-actions"

/** The type of what is dragged, so a column accepts only lead cards. */
export const dragType = "application/x-serdeo-lead"

const day = 86_400_000

/** Name, need, source, age, worth and follow-up. The menu does everything a drag can. */
export function LeadCard({
  lead,
  actions,
}: {
  lead: Lead
  actions: LeadActions
}) {
  const t = useTranslations("leads")
  const tSource = useTranslations("jobs.source")
  const format = useFormat()
  const reason = useReasonLabel()
  const [dragging, setDragging] = useState(false)
  const today = format.today()
  const days = Math.max(
    0,
    Math.round((Date.parse(today) - Date.parse(lead.created)) / day),
  )
  const open = isOpen(lead)
  const due = open && !!lead.followUp && lead.followUp <= today
  const { manage } = actions.allowed

  return (
    <article
      draggable={manage}
      onDragStart={(event) => {
        event.dataTransfer.setData(dragType, lead.id)
        event.dataTransfer.effectAllowed = "move"
        setDragging(true)
      }}
      onDragEnd={() => setDragging(false)}
      className={cn(
        "relative rounded-xl border bg-card p-3 shadow-xs transition-[box-shadow,border-color,opacity] hover:border-ring/40 hover:shadow-sm",
        manage && "cursor-grab active:cursor-grabbing",
        dragging && "opacity-40",
      )}
    >
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            disabled={!manage}
            onClick={() => actions.open(lead)}
            className={cn(rowLink, "rounded-xl text-start")}
          >
            {lead.name}
          </button>
          <p className="line-clamp-2 text-[0.8125rem] text-muted-foreground">
            <bdi>{lead.need}</bdi>
          </p>
        </div>
        <div className={cn(aboveRowLink, "-me-1.5 -mt-1.5")}>
          <LeadMenu lead={lead} actions={actions} />
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <Dots items={[tSource(lead.source), t("card.age", { days })]} />
        {lead.value > 0 && (
          <span className="ms-auto font-semibold text-foreground tabular-nums">
            {format.money(lead.value, lead.currency)}
          </span>
        )}
      </div>

      {open && lead.followUp && (
        <p
          className={cn(
            "mt-2.5 flex items-start gap-1.5 rounded-lg px-2 py-1.5 text-xs",
            due
              ? "bg-amber-soft font-medium text-amber-ink"
              : "bg-secondary text-muted-foreground",
          )}
        >
          <CalendarIcon className="mt-px size-3.5 shrink-0" />
          <span className="min-w-0">
            {t("card.followUp", { date: format.date(lead.followUp) })}
            {lead.followUpNote && (
              <>
                {" · "}
                <bdi>{lead.followUpNote}</bdi>
              </>
            )}
          </span>
        </p>
      )}
      {lead.status === "lost" && lead.lostReason && (
        <p className="mt-2.5 rounded-lg bg-secondary px-2 py-1.5 text-xs text-muted-foreground">
          <bdi>{reason(lead.lostReason)}</bdi>
        </p>
      )}
    </article>
  )
}

function LeadMenu({ lead, actions }: { lead: Lead; actions: LeadActions }) {
  const t = useTranslations("leads")
  const router = useRouter()
  const { allowed } = actions

  return (
    <ActionMenu
      label={t("card.menu", { name: lead.name })}
      actions={[
        allowed.manage && {
          label: t("actions.edit"),
          icon: EditIcon,
          onSelect: () => actions.open(lead),
        },
        ...leadStatuses
          .filter((status) => allowed.manage && status !== lead.status)
          .map((status) => ({
            label: t("board.moveTo", { status: t(`status.${status}`) }),
            icon: ChevronRightIcon,
            onSelect: () => actions.move(lead, status),
          })),
        lead.customerId
          ? {
              label: t("actions.openCustomer"),
              icon: CustomersIcon,
              onSelect: () =>
                router.push(routes.customer(lead.customerId) as Route),
            }
          : allowed.customer && {
              label: t("actions.customer"),
              icon: CustomersIcon,
              onSelect: () => actions.convert(lead, "customer"),
            },
        allowed.quote && {
          label: t("actions.quote"),
          icon: QuoteIcon,
          onSelect: () => actions.convert(lead, "quote"),
        },
        allowed.job && {
          label: t("actions.job"),
          icon: JobsIcon,
          onSelect: () => actions.convert(lead, "job"),
        },
      ]}
    />
  )
}
