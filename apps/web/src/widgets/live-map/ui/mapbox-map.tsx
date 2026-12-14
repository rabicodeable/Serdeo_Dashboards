"use client"

import "mapbox-gl/dist/mapbox-gl.css"

import {
  type JobPin,
  type Point,
  type TrackedTechnician,
} from "@serdeo/contracts/tracking"
import mapboxgl from "mapbox-gl"
import { useLocale, useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"

import { colourOf, initialsOf } from "@/entities/tracking"
import { useFormat } from "@/shared/format"
import { linesOf, placesOf } from "../model/shapes"
import { type LiveMapProps } from "./live-map"

/** Quiet colours, so people and routes stand out. */
const styles = {
  light: "mapbox://styles/mapbox/light-v11",
  dark: "mapbox://styles/mapbox/dark-v11",
}
const followZoom = 14.5

const toLngLat = ({ lng, lat }: Point): [number, number] => [lng, lat]
const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

type Moving = { marker: mapboxgl.Marker; element: HTMLElement; frame: number }

/** A round button with initials. While driving it pulses and shows the way it faces. */
function personElement() {
  const element = document.createElement("button")
  element.type = "button"
  element.className =
    "group relative grid size-10 cursor-pointer place-items-center rounded-full border-[3px] border-white text-[0.8125rem] font-semibold text-white shadow-lg outline-none transition-[width,height] focus-visible:ring-4 focus-visible:ring-ring/60 data-selected:size-12 data-selected:ring-4 data-selected:ring-white/80"
  element.innerHTML = `<span data-part="pulse" class="pointer-events-none absolute -inset-2 hidden animate-ping rounded-full opacity-25 motion-reduce:animate-none"></span><span data-part="heading" class="pointer-events-none absolute inset-0 hidden"><span class="absolute inset-x-0 -top-2.5 mx-auto w-0 border-x-[6px] border-b-[8px] border-x-transparent"></span></span><span data-part="initials" aria-hidden="true" class="relative"></span>`
  return element
}

function paintPerson(
  element: HTMLElement,
  technician: TrackedTechnician,
  label: string,
  selected: boolean,
) {
  const colour = colourOf(technician.id)
  const driving = technician.state === "on-the-way"
  const part = (name: string) =>
    element.querySelector<HTMLElement>(`[data-part=${name}]`)
  element.style.backgroundColor = colour
  element.setAttribute("aria-label", label)
  // Mapbox marks markers as images; this one is a button
  element.removeAttribute("role")
  element.setAttribute("aria-pressed", String(selected))
  element.toggleAttribute("data-selected", selected)
  const initials = part("initials")
  if (initials) initials.textContent = initialsOf(technician.name)
  const pulse = part("pulse")
  if (pulse) {
    pulse.style.backgroundColor = colour
    pulse.classList.toggle("hidden", !driving)
  }
  const heading = part("heading")
  if (heading) {
    heading.classList.toggle("hidden", !driving || technician.heading == null)
    heading.style.transform = `rotate(${technician.heading ?? 0}deg)`
    const arrow = heading.firstElementChild as HTMLElement | null
    if (arrow) arrow.style.borderBottomColor = colour
  }
}

/** A small label at the address of a visit, showing its time. */
function pinElement(job: JobPin, time: string, label: string, colour?: string) {
  const element = document.createElement("div")
  element.setAttribute("role", "img")
  element.setAttribute("aria-label", label)
  element.title = label
  element.className =
    "grid h-6 place-items-center rounded-full border-2 border-white bg-[#0b2a3c] px-2 text-[0.6875rem] font-semibold whitespace-nowrap text-white shadow-md tabular-nums"
  if (colour) element.style.backgroundColor = colour
  element.textContent = time
  element.dataset.job = job.id
  return element
}

export function MapboxMap({
  token,
  board,
  selected,
  onSelect,
  onFail,
  dark,
}: LiveMapProps & { onFail: () => void; dark: boolean }) {
  const t = useTranslations("tracking")
  const locale = useLocale()
  const format = useFormat()
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const people = useRef(new Map<string, Moving>())
  const pins = useRef(new Map<string, mapboxgl.Marker>())
  const fitted = useRef(false)
  const [ready, setReady] = useState(false)
  const select = useRef(onSelect)
  useEffect(() => {
    select.current = onSelect
  })

  // The map itself, once
  useEffect(() => {
    if (!box.current) return
    mapboxgl.accessToken = token
    const rtl = document.documentElement.dir === "rtl"
    const created = new mapboxgl.Map({
      container: box.current,
      style: styles[dark ? "dark" : "light"],
      center: toLngLat(board.base),
      zoom: 11,
      language: locale,
      attributionControl: false,
    })
    created.addControl(
      new mapboxgl.AttributionControl({ compact: true }),
      rtl ? "bottom-left" : "bottom-right",
    )
    created.addControl(
      new mapboxgl.NavigationControl({ showCompass: false }),
      rtl ? "top-left" : "top-right",
    )
    // A wrong token or no connection: the page shows its message instead
    created.on("error", () => {
      if (!created.isStyleLoaded()) onFail()
    })
    created.on("load", () => {
      created.addSource("lines", { type: "geojson", data: linesOf(board) })
      created.addLayer({
        id: "trail",
        type: "line",
        source: "lines",
        filter: ["==", ["get", "kind"], "trail"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["get", "colour"],
          "line-width": 3,
          "line-opacity": 0.35,
          "line-dasharray": [1, 2],
        },
      })
      created.addLayer({
        id: "route-edge",
        type: "line",
        source: "lines",
        filter: ["==", ["get", "kind"], "route"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#ffffff", "line-width": 8 },
      })
      created.addLayer({
        id: "route",
        type: "line",
        source: "lines",
        filter: ["==", ["get", "kind"], "route"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ["get", "colour"], "line-width": 4.5 },
      })
      setReady(true)
    })
    map.current = created
    const moving = people.current
    const placed = pins.current

    return () => {
      for (const { frame } of moving.values()) cancelAnimationFrame(frame)
      moving.clear()
      placed.clear()
      created.remove()
      map.current = null
      fitted.current = false
    }
    // The map is made once per token and language. Data arrives in the next effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, locale])

  // People, routes and pins, each time new places arrive
  useEffect(() => {
    const current = map.current
    if (!current || !ready) return
    const source = current.getSource<mapboxgl.GeoJSONSource>("lines")
    source?.setData(linesOf(board))

    const seen = new Set<string>()
    for (const technician of board.technicians) {
      if (!technician.position) continue
      seen.add(technician.id)
      const label = t("map.marker", {
        name: technician.name,
        state: t(`states.${technician.state}`),
      })
      const target = toLngLat(technician.position)
      let moving = people.current.get(technician.id)
      if (!moving) {
        const element = personElement()
        element.addEventListener("click", () => select.current?.(technician.id))
        const marker = new mapboxgl.Marker({ element })
          .setLngLat(target)
          .addTo(current)
        moving = { marker, element, frame: 0 }
        people.current.set(technician.id, moving)
      } else {
        glide(moving, target)
      }
      paintPerson(moving.element, technician, label, technician.id === selected)
    }
    for (const [id, moving] of people.current) {
      if (seen.has(id)) continue
      cancelAnimationFrame(moving.frame)
      moving.marker.remove()
      people.current.delete(id)
    }

    // Visits: in the colour of whoever is driving there
    for (const marker of pins.current.values()) marker.remove()
    pins.current.clear()
    for (const job of board.jobs) {
      const driver = board.technicians.find(
        (person) => person.job?.id === job.id,
      )
      const time = format.time(job.start)
      const label = t("map.pin", {
        number: job.number,
        time,
        customer: job.customer,
      })
      const element = pinElement(
        job,
        time,
        label,
        driver ? colourOf(driver.id) : undefined,
      )
      const marker = new mapboxgl.Marker({ element, anchor: "bottom" })
        .setLngLat(toLngLat(job.destination))
        .addTo(current)
      pins.current.set(job.id, marker)
    }

    if (!fitted.current) {
      fitted.current = true
      showAll(current, board)
    }
  }, [board, ready, selected, t, format])

  // Following one person
  useEffect(() => {
    const current = map.current
    if (!current || !ready) return
    const person = board.technicians.find(({ id }) => id === selected)
    if (person?.position) {
      current.flyTo({
        center: toLngLat(person.position),
        zoom: Math.max(current.getZoom(), followZoom),
        essential: false,
      })
    } else if (!selected && fitted.current) {
      showAll(current, board)
    }
    // Only when the choice changes, not on every new place
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, ready])

  return (
    <div
      ref={box}
      role="region"
      aria-label={t("map.label")}
      className="size-full"
    />
  )
}

/** Moves a marker smoothly to its new place, unless motion is reduced. */
function glide(moving: Moving, to: [number, number]) {
  cancelAnimationFrame(moving.frame)
  const from = moving.marker.getLngLat()
  if (reducedMotion()) {
    moving.marker.setLngLat(to)
    return
  }
  const start = performance.now()
  const step = (now: number) => {
    const share = Math.min(1, (now - start) / 900)
    const ease = 1 - (1 - share) ** 3
    moving.marker.setLngLat([
      from.lng + (to[0] - from.lng) * ease,
      from.lat + (to[1] - from.lat) * ease,
    ])
    if (share < 1) moving.frame = requestAnimationFrame(step)
  }
  moving.frame = requestAnimationFrame(step)
}

function showAll(map: mapboxgl.Map, board: LiveMapProps["board"]) {
  const places = placesOf(board)
  const bounds = new mapboxgl.LngLatBounds()
  for (const place of places) bounds.extend(toLngLat(place))
  map.fitBounds(bounds, { padding: 64, maxZoom: followZoom, duration: 0 })
}
