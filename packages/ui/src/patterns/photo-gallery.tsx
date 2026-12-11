"use client"

import { useState } from "react"

import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHandle,
  DialogTitle,
} from "@serdeo/ui/components/dialog"
import { ChevronLeftIcon, ChevronRightIcon } from "@serdeo/ui/icons"
import { CloseIcon } from "@serdeo/ui/marks"
import { IconButton } from "./icon-button"
import { useUi } from "./ui-provider"

export type Photo = { id: string; url: string; label: string; note: string }

/** Uses plain images: these are private photos and must not pass through a public image cache. */
export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const { labels } = useUi()
  const [index, setIndex] = useState<number>()
  const photo = index == null ? undefined : photos[index]

  const move = (step: number) =>
    setIndex((at = 0) => (at + step + photos.length) % photos.length)

  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {photos.map((item, at) => (
          <li key={item.id}>
            <button
              type="button"
              aria-label={`${item.label} ${at + 1}`}
              onClick={() => setIndex(at)}
              className="group relative block aspect-4/3 w-full overflow-hidden rounded-xl border bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <img
                src={item.url}
                alt=""
                loading="lazy"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute start-2 bottom-2 rounded-full bg-sidebar/85 px-2 py-0.5 text-[0.8125rem] text-white">
                {item.label}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog
        open={Boolean(photo)}
        onOpenChange={(open) => {
          if (!open) setIndex(undefined)
        }}
      >
        <DialogContent
          className="sm:max-w-2xl"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") move(-1)
            if (event.key === "ArrowRight") move(1)
          }}
        >
          <DialogHandle />
          {photo && (
            <DialogBody className="sm:p-5">
              <div className="flex items-center gap-1">
                <div className="flex-1">
                  <DialogTitle>{photo.label}</DialogTitle>
                  <DialogDescription>{photo.note}</DialogDescription>
                </div>
                <IconButton
                  icon={ChevronLeftIcon}
                  label={labels.previous}
                  onClick={() => move(-1)}
                />
                <IconButton
                  icon={ChevronRightIcon}
                  label={labels.next}
                  onClick={() => move(1)}
                />
                <IconButton
                  icon={CloseIcon}
                  label={labels.close}
                  onClick={() => setIndex(undefined)}
                />
              </div>
              <img
                src={photo.url}
                alt={photo.label}
                className="max-h-[65dvh] w-full rounded-xl bg-muted object-contain"
              />
            </DialogBody>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
