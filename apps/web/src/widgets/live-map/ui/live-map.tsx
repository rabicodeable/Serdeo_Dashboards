"use client"

import { type TrackingBoard } from "@serdeo/contracts/tracking"
import { cn } from "cn"
import dynamic from "next/dynamic"
import { useState } from "react"

import { Skeleton } from "@serdeo/ui/components/skeleton"
import { useIsDark } from "@/shared/theme"
import { MapUnavailable } from "./map-unavailable"

/** Mapbox is large, so it loads only on pages with a map, and only in the browser. */
const MapboxMap = dynamic(
  () => import("./mapbox-map").then(({ MapboxMap }) => MapboxMap),
  {
    ssr: false,
    loading: () => <Skeleton className="size-full rounded-none" />,
  },
)

export type LiveMapProps = {
  /** Public Mapbox token, from the server. No token: no map. */
  token: string
  board: TrackingBoard
  /** The technician to follow. */
  selected?: string
  onSelect?: (id: string) => void
  /** Only these technicians and visits. Leave out for everyone. */
  only?: { technician?: string; job?: string }
  className?: string
}

/** Technicians, the road ahead and today's visits, moving as their phones report. */
export function LiveMap({ className, only, board, ...props }: LiveMapProps) {
  const [failed, setFailed] = useState(false)
  const dark = useIsDark()
  const shown = only
    ? {
        ...board,
        technicians: board.technicians.filter(
          ({ id }) => id === only.technician,
        ),
        jobs: board.jobs.filter(({ id }) => id === only.job),
      }
    : board

  return (
    <div
      className={cn("relative isolate overflow-hidden bg-secondary", className)}
    >
      {props.token && !failed ? (
        // A new style means a new map, so it starts again when the theme changes
        <MapboxMap
          key={dark ? "dark" : "light"}
          {...props}
          dark={dark}
          board={shown}
          onFail={() => setFailed(true)}
        />
      ) : (
        <MapUnavailable />
      )}
    </div>
  )
}
