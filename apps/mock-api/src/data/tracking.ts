import {
  type Point,
  type TrackedTechnician,
  type TrackingBoard,
} from "@serdeo/contracts/tracking"

import { dayFromToday } from "./dates"
import { type StoredJob, type Workspace } from "./workspace"

/*
 * Stands in for the technician app (GPS-04) and for address lookup.
 * The real API stores the pings the phones send and looks up each address once.
 */

/** The business address in the sample: 2200 E Cesar Chavez St, Austin. */
const base: Point = { lat: 30.256, lng: -97.72 }

/** Where the sample customers live, by customer id. */
const places: Record<string, Point> = {
  "1": { lat: 30.221, lng: -97.771 },
  "2": { lat: 30.2617, lng: -97.747 },
  "3": { lat: 30.505, lng: -97.679 },
  "4": { lat: 30.27, lng: -97.7445 },
  "5": { lat: 30.299, lng: -97.7365 },
  "6": { lat: 30.505, lng: -97.82 },
  "7": { lat: 30.2655, lng: -97.733 },
  "8": { lat: 30.318, lng: -97.74 },
  "9": { lat: 30.242, lng: -97.756 },
  "10": { lat: 30.44, lng: -97.62 },
  "11": { lat: 30.313, lng: -97.72 },
  "12": { lat: 30.248, lng: -97.77 },
}

/** A new customer gets a stable place near the business, from their address. */
const placeOf = (customerId: string, address: string): Point => {
  const known = places[customerId]
  if (known) return known
  let hash = 0
  for (const letter of address) hash = (hash * 31 + letter.charCodeAt(0)) | 0
  return {
    lat: base.lat + ((hash % 400) / 400) * 0.06,
    lng: base.lng + (((hash >> 8) % 400) / 400) * 0.06,
  }
}

const radius = 6_371_000
const rad = (degrees: number) => (degrees * Math.PI) / 180

export const metresBetween = (a: Point, b: Point) => {
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * radius * Math.asin(Math.sqrt(h))
}

const bearing = (a: Point, b: Point) => {
  const y = Math.sin(rad(b.lng - a.lng)) * Math.cos(rad(b.lat))
  const x =
    Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) -
    Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lng - a.lng))
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
}

/** Corners like city blocks: north-south first, then east-west, in a few steps. */
const roadBetween = (from: Point, to: Point): Point[] => {
  const corner = { lat: to.lat, lng: from.lng }
  const steps = (a: Point, b: Point, count: number) =>
    Array.from({ length: count }, (_, step) => ({
      lat: a.lat + ((b.lat - a.lat) * (step + 1)) / count,
      lng: a.lng + ((b.lng - a.lng) * (step + 1)) / count,
    }))
  return [from, ...steps(from, corner, 4), ...steps(corner, to, 4)]
}

/** The place a share of the way along a road, the road behind and the road ahead. */
const along = (road: Point[], share: number) => {
  const lengths = road
    .slice(1)
    .map((point, index) => metresBetween(road[index] as Point, point))
  let left = lengths.reduce((sum, length) => sum + length, 0) * share
  for (const [index, length] of lengths.entries()) {
    const from = road[index] as Point
    const to = road[index + 1] as Point
    if (left <= length) {
      const part = length ? left / length : 0
      const here = {
        lat: from.lat + (to.lat - from.lat) * part,
        lng: from.lng + (to.lng - from.lng) * part,
      }
      return {
        here,
        heading: Math.round(bearing(from, to)),
        behind: [...road.slice(0, index + 1), here],
        ahead: [here, ...road.slice(index + 1)],
      }
    }
    left -= length
  }
  const end = road.at(-1) as Point
  return { here: end, heading: 0, behind: road, ahead: [end] }
}

/** About 35 km/h through the city. */
const speed = 35_000 / 3_600_000
/** The drive starts again every 15 minutes, so the sample keeps moving. */
const loop = 15 * 60_000

const ago = (now: number, ms: number) => new Date(now - ms).toISOString()

/** Where each technician is now, made from today's visits. */
export function trackingOf(
  workspace: Workspace,
  now = Date.now(),
): TrackingBoard {
  const today = dayFromToday(0)
  const visits = workspace.jobs
    .filter((job) => job.date === today && job.status !== "cancelled")
    .sort((a, b) => a.start - b.start)

  const destination = (job: StoredJob) => placeOf(job.customerId, job.address)
  const jobOf = (job: StoredJob) => {
    const customer = workspace.customers.find((c) => c.id === job.customerId)
    const service = workspace.services.find((s) => s.id === job.serviceId)
    return {
      id: job.id,
      number: job.number,
      customer: customer?.name ?? "",
      service: service?.name ?? { en: "", ar: "" },
      address: job.address,
      destination: destination(job),
      eta: null,
      meters: null,
      route: [],
    }
  }

  const technicians = workspace.technicians.map((person): TrackedTechnician => {
    const mine = visits.filter((job) => job.technicianId === person.id)
    const driving = mine.find((job) => job.visit === "on-the-way")
    const working = mine.find((job) => job.visit === "working")
    const offDuty = !person.active || person.daysOff.includes(today)
    const idle = { id: person.id, name: person.name, heading: null, job: null }

    if (offDuty) {
      return {
        ...idle,
        state: "off-duty",
        position: null,
        seen: null,
        trail: [],
      }
    }
    if (driving) {
      // From the visit before, or from the office
      const before = mine.filter((job) => job.start < driving.start).at(-1)
      const road = roadBetween(
        before ? destination(before) : base,
        destination(driving),
      )
      const trip = along(road, ((now % loop) / loop) * 0.92)
      const meters = Math.round(
        trip.ahead
          .slice(1)
          .reduce(
            (sum, point, step) =>
              sum + metresBetween(trip.ahead[step] as Point, point),
            0,
          ),
      )
      return {
        ...idle,
        state: "on-the-way",
        position: trip.here,
        heading: trip.heading,
        seen: ago(now, 8_000),
        job: {
          ...jobOf(driving),
          eta: new Date(now + meters / speed).toISOString(),
          meters,
          route: trip.ahead,
        },
        trail: [base, ...trip.behind],
      }
    }
    if (working) {
      const place = destination(working)
      return {
        ...idle,
        state: "on-site",
        position: { lat: place.lat + 0.0002, lng: place.lng - 0.0002 },
        seen: ago(now, 70_000),
        job: jobOf(working),
        trail: [base, place],
      }
    }
    // On duty, with nothing to do right now
    const parked = { lat: base.lat + 0.019, lng: base.lng - 0.04 }
    return {
      ...idle,
      state: "available",
      position: parked,
      seen: ago(now, 180_000),
      trail: [base, parked],
    }
  })

  return {
    base,
    technicians,
    jobs: visits.map((job) => ({
      id: job.id,
      number: job.number,
      customer:
        workspace.customers.find((c) => c.id === job.customerId)?.name ?? "",
      start: job.start,
      status: job.status,
      destination: destination(job),
      technicianId: job.technicianId,
    })),
  }
}
