import { type Point, type TrackingBoard } from "@serdeo/contracts/tracking"
import { colourOf } from "@/entities/tracking"

const line = (points: Point[], kind: "route" | "trail", colour: string) => ({
  type: "Feature" as const,
  properties: { kind, colour },
  geometry: {
    type: "LineString" as const,
    coordinates: points.map(({ lng, lat }) => [lng, lat]),
  },
})

/** The road ahead of each driver, and where everyone has been today. */
export const linesOf = ({ technicians }: TrackingBoard) => ({
  type: "FeatureCollection" as const,
  features: technicians.flatMap(({ id, job, trail }) => [
    ...(trail.length > 1 ? [line(trail, "trail", colourOf(id))] : []),
    ...(job && job.route.length > 1
      ? [line(job.route, "route", colourOf(id))]
      : []),
  ]),
})

/** Every place worth seeing at once: people, today's visits and the office. */
export const placesOf = ({ base, technicians, jobs }: TrackingBoard) => [
  base,
  ...technicians.flatMap(({ position }) => (position ? [position] : [])),
  ...jobs.map(({ destination }) => destination),
]
