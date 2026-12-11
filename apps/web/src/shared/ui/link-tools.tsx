"use client"

import { type Route } from "next"
import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import { toast } from "@serdeo/ui/components/toast"
import { CopyIcon, DownloadIcon, ShowIcon } from "@serdeo/ui/icons"
import { LinkButton } from "./link-button"

/** Open or copy the customer's link, and print or save the page as PDF. */
export function LinkTools({ link }: { link: string }) {
  const t = useTranslations("common")

  const copy = async () => {
    await navigator.clipboard.writeText(window.location.origin + link)
    toast.success({ title: t("linkCopied") })
  }

  return (
    <div className="flex flex-col gap-2 *:justify-start">
      {link && (
        <>
          <LinkButton href={link as Route} target="_blank" variant="outline">
            <ShowIcon />
            {t("customerView")}
          </LinkButton>
          <Button variant="outline" onClick={() => void copy()}>
            <CopyIcon />
            {t("copyLink")}
          </Button>
        </>
      )}
      <Button variant="outline" onClick={() => window.print()}>
        <DownloadIcon />
        {t("print")}
      </Button>
    </div>
  )
}
