"use client"

import { cn } from "cn"
import { useState, type PointerEvent } from "react"

import { ticks } from "../lib/ticks"

type Point = {
  id: string
  label: string
  value: number
}

type TrendChartProps = {
  /** Says what the chart shows, for screen readers. */
  title: string
  points: Point[]
  /** Bars for amounts per day, a line for a running level. */
  kind: "bars" | "line"
  format: (value: number) => string
  /** Short form for the side of the chart. */
  formatTick: (value: number) => string
}

/** One series over time. Time runs left to right in every language. */
export function TrendChart({
  title,
  points,
  kind,
  format,
  formatTick,
}: TrendChartProps) {
  const [active, setActive] = useState<number>()
  const levels = ticks(Math.max(...points.map(({ value }) => value)))
  const top = levels.at(-1) ?? 1

  // Percent of the plot. Every point sits in the middle of its own column
  const x = (index: number) => ((index + 0.5) / points.length) * 100
  const y = (value: number) => 100 - (value / top) * 100
  const line = points.map(({ value }, index) => `${x(index)},${y(value)}`)
  const point = active == null ? undefined : points[active]

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(
      ((event.clientX - box.left) / box.width) * points.length,
    )
    setActive(Math.min(points.length - 1, Math.max(0, index)))
  }

  return (
    <figure dir="ltr" className="flex gap-3 text-[0.8125rem]">
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <tbody>
            {points.map(({ id, label, value }) => (
              <tr key={id}>
                <th scope="row">{label}</th>
                <td>{format(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        aria-hidden="true"
        className="flex h-52 flex-col-reverse justify-between text-end text-muted-foreground tabular-nums md:h-60"
      >
        {levels.map((level) => (
          <span key={level} className="-my-2.5 leading-5">
            {formatTick(level)}
          </span>
        ))}
      </div>

      <div aria-hidden="true" className="min-w-0 flex-1">
        <div
          className="relative h-52 touch-pan-y md:h-60"
          onPointerMove={follow}
          onPointerDown={follow}
          onPointerLeave={() => setActive(undefined)}
        >
          {levels.map((level) => (
            <span
              key={level}
              className="absolute inset-x-0 border-t border-border"
              style={{ top: `${y(level)}%` }}
            />
          ))}

          {kind === "line" ? (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full text-primary"
            >
              <polygon
                points={`${x(0)},100 ${line.join(" ")} ${x(points.length - 1)},100`}
                className="fill-primary/10"
              />
              <polyline
                points={line.join(" ")}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          ) : (
            <div className="absolute inset-0 flex items-end">
              {points.map(({ id, value }, index) => (
                <span key={id} className="flex h-full flex-1 items-end px-px">
                  <span
                    className={cn(
                      "mx-auto w-full max-w-6 rounded-t-sm bg-primary transition-opacity",
                      active != null && active !== index && "opacity-40",
                    )}
                    style={{ height: `${100 - y(value)}%` }}
                  />
                </span>
              ))}
            </div>
          )}

          {point && active != null && (
            <>
              {kind === "line" && (
                <>
                  <span
                    className="absolute inset-y-0 w-px bg-foreground/25"
                    style={{ left: `${x(active)}%` }}
                  />
                  <span
                    className="absolute size-3 -translate-1/2 rounded-full border-2 border-card bg-primary"
                    style={{ left: `${x(active)}%`, top: `${y(point.value)}%` }}
                  />
                </>
              )}
              <span
                className="pointer-events-none absolute -top-2 z-10 rounded-lg bg-sidebar px-2.5 py-1.5 whitespace-nowrap text-white shadow-lg"
                style={{
                  left: `${x(active)}%`,
                  // Moves with the pointer but never leaves the card
                  translate: `-${x(active)}% 0`,
                }}
              >
                <span className="block text-sidebar-foreground">
                  {point.label}
                </span>
                <span className="font-semibold tabular-nums">
                  {format(point.value)}
                </span>
              </span>
            </>
          )}
        </div>

        <div className="mt-2 flex justify-between gap-2 text-muted-foreground">
          <span>{points[0]?.label}</span>
          <span>{points[Math.floor(points.length / 2)]?.label}</span>
          <span>{points.at(-1)?.label}</span>
        </div>
      </div>
    </figure>
  )
}
