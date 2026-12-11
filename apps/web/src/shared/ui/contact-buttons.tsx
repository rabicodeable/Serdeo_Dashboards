"use client"

import { cn } from "cn"
import { useTranslations } from "next-intl"

import { buttonVariants } from "@serdeo/ui/components/button"
import { CallIcon, WhatsAppIcon } from "@serdeo/ui/icons"

const look = cn(buttonVariants({ variant: "outline" }))

/** Opens the phone or WhatsApp with this number. */
export function ContactButtons({ phone }: { phone: string }) {
  const t = useTranslations("common")
  const digits = phone.replace(/\D/g, "")

  return (
    <div className="grid grid-cols-2 gap-2">
      <a href={`tel:+${digits}`} className={look}>
        <CallIcon />
        {t("call")}
      </a>
      <a
        href={`https://wa.me/${digits}`}
        target="_blank"
        rel="noreferrer"
        className={look}
      >
        <WhatsAppIcon />
        {t("whatsapp")}
      </a>
    </div>
  )
}
