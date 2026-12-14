import {
  type TrackedTechnician,
  type TrackingState,
} from "@serdeo/contracts/tracking"
import { type Tone } from "@serdeo/ui/patterns/status-badge"

/** Busiest first, so the people who matter now are at the top. */
export const stateOrder: TrackingState[] = [
  "on-the-way",
  "on-site",
  "available",
  "tracking-off",
  "off-duty",
]

export const stateTones: Record<TrackingState, Tone> = {
  "on-the-way": "blue",
  "on-site": "violet",
  available: "green",
  "tracking-off": "amber",
  "off-duty": "neutral",
}

export const byState = (a: TrackedTechnician, b: TrackedTechnician) =>
  stateOrder.indexOf(a.state) - stateOrder.indexOf(b.state) ||
  a.name.localeCompare(b.name)

/** A phone that has not reported for this long has probably lost signal. */
const staleAfter = 10 * 60_000

export const isStale = (seen: string | null, now = Date.now()) =>
  !!seen && now - Date.parse(seen) > staleAfter

/** One colour per person, the same on the map and in the list. */
const colours = [
  "#0f766e",
  "#1d4fa8",
  "#7c3aed",
  "#b45309",
  "#be185d",
  "#4d7c0f",
  "#0e7490",
  "#9f1239",
]

export const colourOf = (id: string) => {
  let hash = 0
  for (const letter of id) hash = (hash * 31 + letter.charCodeAt(0)) | 0
  return colours[Math.abs(hash) % colours.length] as string
}

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

/** The US and the UK drive in miles. */
export const usesMiles = (country: string | undefined) =>
  country === "US" || country === "GB"

/** Whole minutes from now until a moment, never below zero. */
export const minutesUntil = (moment: string, now = Date.now()) =>
  Math.max(0, Math.round((Date.parse(moment) - now) / 60_000))
