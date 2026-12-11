"use client"

import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { AddIcon } from "@serdeo/ui/icons"
import { CreateJobForm } from "./create-job-form"

/** The button and its window. Place it once per page, in the header or the empty state. */
export function CreateJob({
  customerId,
  date,
}: {
  customerId?: string
  date?: string
}) {
  const t = useTranslations("jobs")
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <AddIcon className="size-5" />
        {t("new")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <CreateJobForm
            customerId={customerId}
            date={date}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
