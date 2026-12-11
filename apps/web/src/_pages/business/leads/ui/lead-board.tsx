"use client"

import {
  type LeadBoard as Board,
  type LeadStatus,
} from "@serdeo/contracts/lead"
import { useQuery } from "@tanstack/react-query"
import { cn } from "cn"
import { type Route } from "next"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { useState, type ReactNode } from "react"

import { Card } from "@serdeo/ui/components/card"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { useSession } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { LoadError } from "@/shared/ui"
import { boardQuery, type BoardSearch } from "../api/leads"
import { tones } from "../model/status"
import { dragType, LeadCard } from "./lead-card"
import { type LeadActions } from "./use-lead-actions"

const columnClass =
  "flex w-[82vw] max-w-80 shrink-0 snap-start flex-col gap-2 rounded-2xl bg-secondary/70 p-2 sm:w-72 xl:w-auto xl:max-w-none xl:min-w-52 xl:flex-1"

/** One column per status. Cards are dragged between columns, or moved with their menu. */
export function LeadBoard({
  search,
  actions,
  empty,
}: {
  search: BoardSearch
  actions: LeadActions
  /** Shown when the business has no leads at all yet. */
  empty: ReactNode
}) {
  const t = useTranslations("leads")
  const board = useQuery(boardQuery(search))
  const { data } = board

  if (board.isError && !data) {
    return (
      <Card className="py-0">
        <LoadError query={board} />
      </Card>
    )
  }
  if (!data) return <BoardSkeleton />
  const narrowed = Boolean(search.q || search.source.length)
  if (!narrowed && data.every(({ total }) => total === 0)) {
    return <Card className="py-0">{empty}</Card>
  }

  const drop = (id: string, status: LeadStatus) => {
    const lead = data.flatMap(({ items }) => items).find((l) => l.id === id)
    if (lead) actions.move(lead, status)
  }

  return (
    <div
      aria-busy={board.isPlaceholderData}
      className="-mx-4 flex snap-x snap-mandatory scroll-px-4 items-start gap-3 overflow-x-auto px-4 pb-4 md:mx-0 md:px-0"
    >
      <p className="sr-only">{t("board.help")}</p>
      {data.map((column) => (
        <Column
          key={column.status}
          column={column}
          actions={actions}
          onDrop={(id) => drop(id, column.status)}
        />
      ))}
    </div>
  )
}

function Column({
  column: { status, total, value, items },
  actions,
  onDrop,
}: {
  column: Board[number]
  actions: LeadActions
  onDrop: (id: string) => void
}) {
  const t = useTranslations("leads")
  const format = useFormat()
  const { business } = useSession()
  const [over, setOver] = useState(false)
  const label = t(`status.${status}`)
  const older = total - items.length

  return (
    <section
      aria-label={t("board.label", { status: label, count: total })}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes(dragType)) return
        event.preventDefault()
        event.dataTransfer.dropEffect = "move"
        setOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setOver(false)
        }
      }}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        onDrop(event.dataTransfer.getData(dragType))
      }}
      className={cn(
        columnClass,
        "transition-[background-color,box-shadow]",
        over && "bg-accent ring-2 ring-primary/40",
      )}
    >
      <header className="flex items-center gap-2 px-1.5 pt-1 pb-1">
        <h2>
          <StatusBadge tone={tones[status]}>{label}</StatusBadge>
        </h2>
        <span className="text-[0.8125rem] font-medium text-muted-foreground tabular-nums">
          {total}
        </span>
        {value > 0 && (
          <span className="ms-auto text-xs text-muted-foreground tabular-nums">
            {format.money(value, business?.currency ?? "USD")}
          </span>
        )}
      </header>

      {items.map((lead) => (
        <LeadCard key={lead.id} lead={lead} actions={actions} />
      ))}
      {!items.length && (
        <p className="grid min-h-24 place-items-center rounded-xl border border-dashed border-border p-4 text-center text-[0.8125rem] text-muted-foreground">
          {over ? t("board.drop") : t("board.empty")}
        </p>
      )}
      {older > 0 && (
        <Link
          href={`${routes.leads}?layout=list&view=${status}` as Route}
          className="rounded-lg px-2 py-1.5 text-center text-[0.8125rem] font-medium text-primary hover:bg-card"
        >
          {t("board.more", { count: older })}
        </Link>
      )}
    </section>
  )
}

export const BoardSkeleton = () => (
  <div className="-mx-4 flex gap-3 overflow-hidden px-4 md:mx-0 md:px-0">
    {[3, 2, 2, 1].map((cards, index) => (
      <div key={index} className={columnClass}>
        <Skeleton className="m-1.5 h-5 w-24 rounded-full" />
        {Array.from({ length: cards }, (_, card) => (
          <Skeleton key={card} className="h-28 rounded-xl" />
        ))}
      </div>
    ))}
  </div>
)
