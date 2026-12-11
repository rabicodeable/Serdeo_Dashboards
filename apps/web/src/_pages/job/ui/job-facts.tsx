"use client"

import { type JobDetails } from "@serdeo/contracts/job"
import { cn } from "cn"
import { useTranslations } from "next-intl"

import { buttonVariants } from "@serdeo/ui/components/button"
import { CallIcon, WhatsAppIcon } from "@serdeo/ui/icons"
import { DetailsList } from "@serdeo/ui/patterns/details-list"
import { Person } from "@serdeo/ui/patterns/person"
import { Section } from "@serdeo/ui/patterns/section"
import { useFormat } from "@/shared/format"

const contact = cn(buttonVariants({ variant: "outline" }))

export function CustomerSection({ job }: { job: JobDetails }) {
  const t = useTranslations("jobs.details")
  const digits = job.customer.phone.replace(/\D/g, "")

  return (
    <Section title={t("customer")}>
      <Person
        name={job.customer.name}
        note={<bdi dir="ltr">{job.customer.phone}</bdi>}
      />
      <div className="mt-4 grid grid-cols-2 gap-2">
        <a href={`tel:+${digits}`} className={contact}>
          <CallIcon />
          {t("call")}
        </a>
        <a
          href={`https://wa.me/${digits}`}
          target="_blank"
          rel="noreferrer"
          className={contact}
        >
          <WhatsAppIcon />
          {t("whatsapp")}
        </a>
      </div>
    </Section>
  )
}

export function VisitSection({ job }: { job: JobDetails }) {
  const t = useTranslations("jobs")
  const format = useFormat()

  return (
    <Section title={t("details.visit")}>
      <DetailsList
        items={[
          { label: t("details.date"), value: format.date(job.date) },
          {
            label: t("details.time"),
            value: `${format.time(job.start)} – ${format.time(job.start + job.duration)}`,
          },
          {
            label: t("details.technician"),
            value: job.technician?.name ?? t("nobody"),
          },
          { label: t("details.address"), value: job.address },
          { label: t("details.source"), value: t(`source.${job.source}`) },
          { label: t("details.notes"), value: job.notes },
        ]}
      />
    </Section>
  )
}

export function PriceSection({ job }: { job: JobDetails }) {
  const t = useTranslations("jobs.details")
  const format = useFormat()
  const money = (minor: number) => format.money(minor, job.currency)

  return (
    <Section title={t("price")}>
      <DetailsList
        items={[
          { label: format.name(job.service.name), value: money(job.price) },
          { label: t("tax"), value: money(job.tax) },
        ]}
      />
      <p className="mt-3 flex justify-between border-t pt-3 text-base font-semibold">
        {t("total")}
        <span className="tabular-nums">{money(job.total)}</span>
      </p>
    </Section>
  )
}
