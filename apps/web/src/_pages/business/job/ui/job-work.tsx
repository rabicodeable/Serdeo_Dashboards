"use client"

import { cn } from "cn"
import { type JobDetails } from "@serdeo/contracts/job"
import { useTranslations } from "next-intl"

import { TickIcon } from "@serdeo/ui/marks"
import { PhotoGallery } from "@serdeo/ui/patterns/photo-gallery"
import { Section } from "@serdeo/ui/patterns/section"
import { useFormat } from "@/shared/format"

/** What the technician sent from the site: photos, checklist and a note. */
export function WorkSection({ job }: { job: JobDetails }) {
  const t = useTranslations("jobs.details")
  const format = useFormat()

  return (
    <>
      <Section title={t("photos")}>
        {job.photos.length ? (
          <PhotoGallery
            photos={job.photos.map(({ id, url, kind, at }) => ({
              id,
              url,
              label: t(kind),
              note: t("takenAt", { time: format.time(at) }),
            }))}
          />
        ) : (
          <p className="text-muted-foreground">{t("noPhotos")}</p>
        )}
        {job.technicianNote && (
          <figure className="mt-5 border-s-2 border-primary ps-4">
            <figcaption className="text-[0.8125rem] text-muted-foreground">
              {t("technicianNote")}
            </figcaption>
            <blockquote dir="auto" className="mt-0.5">
              {job.technicianNote}
            </blockquote>
          </figure>
        )}
      </Section>

      {job.checklist.length > 0 && (
        <Section title={t("checklist")}>
          <ul className="flex flex-col gap-3">
            {job.checklist.map(({ label, done }) => (
              <li key={label.en} className="flex items-center gap-3">
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full",
                    done
                      ? "bg-primary text-primary-foreground"
                      : "border-2 border-input",
                  )}
                >
                  {done && <TickIcon className="size-3.5" />}
                </span>
                {format.name(label)}
                <span className="sr-only">{t(done ? "done" : "notDone")}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  )
}
