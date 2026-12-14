"use client"

import { type TrackedTechnician } from "@serdeo/contracts/tracking"
import { useQuery } from "@tanstack/react-query"
import { cn } from "cn"
import { type Route } from "next"
import { useTranslations } from "next-intl"
import { parseAsString, useQueryState } from "nuqs"
import { useRef } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Card } from "@serdeo/ui/components/card"
import { GpsOffIcon, TeamIcon } from "@serdeo/ui/icons"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import {
  Arrival,
  byState,
  isStale,
  StateBadge,
  TechnicianAvatar,
  trackingQuery,
} from "@/entities/tracking"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { LinkButton, LoadError } from "@/shared/ui"
import { LiveMap } from "@/widgets/live-map"
import { TrackingSkeleton } from "./tracking-loading"

export function TrackingView({ token }: { token: string }) {
  const t = useTranslations("tracking")
  const nav = useTranslations("shell.nav")
  const board = useQuery(trackingQuery)
  const [selected, setSelected] = useQueryState("t", parseAsString)
  const map = useRef<HTMLDivElement>(null)

  const select = (id: string) => {
    void setSelected(id === selected ? null : id)
    // On phones the list is under the map, so bring the map back into view
    map.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }

  return (
    <>
      <PageHeader
        title={t("title")}
        badge={<LiveBadge />}
        description={t("text")}
      />
      {board.data ? (
        board.data.technicians.length ? (
          <div className="grid items-start gap-4 max-md:pb-16 lg:grid-cols-[22rem_1fr] lg:gap-6">
            <div
              ref={map}
              className="relative scroll-mt-20 lg:sticky lg:top-22 lg:order-last"
            >
              <LiveMap
                token={token}
                board={board.data}
                selected={selected ?? undefined}
                onSelect={select}
                className="h-[50dvh] rounded-xl border lg:h-[calc(100dvh-14rem)]"
              />
              {selected && (
                <Button
                  size="sm"
                  variant="outline"
                  className="absolute end-3 top-3 z-10 bg-background shadow-md"
                  onClick={() => void setSelected(null)}
                >
                  <TeamIcon />
                  {t("showAll")}
                </Button>
              )}
            </div>
            <Card className="gap-0 p-0">
              <h2 className="border-b px-4 py-3 font-semibold">{t("team")}</h2>
              <ul>
                {board.data.technicians.toSorted(byState).map((technician) => (
                  <TechnicianRow
                    key={technician.id}
                    technician={technician}
                    selected={technician.id === selected}
                    onSelect={select}
                  />
                ))}
              </ul>
            </Card>
          </div>
        ) : (
          <Card>
            <StateMessage
              icon={TeamIcon}
              title={t("empty")}
              description={t("emptyHelp")}
              action={
                <LinkButton href={routes.team} variant="outline">
                  {nav("team")}
                </LinkButton>
              }
            />
          </Card>
        )
      ) : board.isError ? (
        <LoadError query={board} />
      ) : (
        <TrackingSkeleton />
      )}
    </>
  )
}

function LiveBadge() {
  const t = useTranslations("tracking")

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-soft px-2.5 py-0.5 text-xs font-semibold text-green-ink">
      <span aria-hidden="true" className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#1f9d55] opacity-60 motion-reduce:animate-none" />
        <span className="relative size-2 rounded-full bg-[#1f9d55]" />
      </span>
      {t("live")}
    </span>
  )
}

function TechnicianRow({
  technician,
  selected,
  onSelect,
}: {
  technician: TrackedTechnician
  selected: boolean
  onSelect: (id: string) => void
}) {
  const t = useTranslations("tracking")
  const format = useFormat()
  const { job, state, seen, position } = technician
  const stale = isStale(seen)
  const help = state === "off-duty" || state === "tracking-off"

  return (
    <li
      className={cn(
        "border-b last:border-0",
        selected &&
          "bg-accent/60 shadow-[inset_3px_0_0_var(--primary)] rtl:shadow-[inset_-3px_0_0_var(--primary)]",
      )}
    >
      <button
        type="button"
        aria-pressed={selected}
        disabled={!position}
        onClick={() => onSelect(technician.id)}
        className="flex w-full gap-3 px-4 pt-4 pb-3 text-start outline-none focus-visible:bg-accent enabled:cursor-pointer enabled:hover:bg-accent/40"
      >
        <TechnicianAvatar technician={technician} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">{technician.name}</span>
            <StateBadge state={state} />
          </span>
          {job && (
            <span className="truncate text-muted-foreground">
              <span className="text-foreground">{job.customer}</span>
              {" · "}
              {job.address}
            </span>
          )}
          {state === "on-the-way" && (
            <span className="text-[0.8125rem] text-muted-foreground">
              <Arrival job={job} />
            </span>
          )}
          {help && (
            <span className="flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
              <GpsOffIcon className="size-4" />
              {t(`help.${state}`)}
            </span>
          )}
          {seen && (
            <span
              suppressHydrationWarning
              className={cn(
                "text-xs text-muted-foreground",
                stale && "font-medium text-amber-ink",
              )}
            >
              {t(stale ? "stale" : "seen", { ago: format.ago(seen) })}
            </span>
          )}
        </span>
      </button>
      {job && (
        <div className="flex justify-end px-4 pb-3">
          <LinkButton
            href={routes.job(job.id) as Route}
            size="sm"
            variant="ghost"
          >
            {t("openJob")} <span className="sr-only">{job.number}</span>
          </LinkButton>
        </div>
      )}
    </li>
  )
}
