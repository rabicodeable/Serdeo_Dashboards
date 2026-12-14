import { z } from "zod"

import { id, localized, minutes } from "./fields"
import { jobStatus } from "./job"

/** A place on the map. */
export const point = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
})

/**
 * What the technician's phone tells us (GPS-03, TEAM-06).
 * Location is sent only while on duty: "off-duty" and "tracking-off" have no position.
 */
export const trackingStates = [
  "on-the-way",
  "on-site",
  "available",
  "off-duty",
  "tracking-off",
] as const

export const trackedTechnician = z.object({
  id,
  name: z.string(),
  state: z.enum(trackingStates),
  position: point.nullable(),
  /** Direction of travel in degrees, 0 is north. Only while moving. */
  heading: z.number().min(0).max(360).nullable(),
  /** When the phone last sent its place (GPS-06 freshness). */
  seen: z.iso.datetime().nullable(),
  /** The visit they are on the way to, or working at. */
  job: z
    .object({
      id,
      number: z.string(),
      customer: z.string(),
      service: localized,
      address: z.string(),
      destination: point,
      /** Expected arrival. Only on the way. */
      eta: z.iso.datetime().nullable(),
      /** Distance left in metres. Only on the way. */
      meters: z.number().int().min(0).nullable(),
      /** The road still to drive, from where they are now. */
      route: z.array(point),
    })
    .nullable(),
  /** Where they have been today (GPS-06). */
  trail: z.array(point),
})

/** A visit of today, pinned at its address. */
export const jobPin = z.object({
  id,
  number: z.string(),
  customer: z.string(),
  start: minutes,
  status: jobStatus,
  destination: point,
  technicianId: z.string().nullable(),
})

export const trackingBoard = z.object({
  /** The business address, where the map starts when nobody is out. */
  base: point,
  technicians: z.array(trackedTechnician),
  jobs: z.array(jobPin),
})

export type Point = z.infer<typeof point>
export type TrackingState = (typeof trackingStates)[number]
export type TrackedTechnician = z.infer<typeof trackedTechnician>
export type JobPin = z.infer<typeof jobPin>
export type TrackingBoard = z.infer<typeof trackingBoard>
