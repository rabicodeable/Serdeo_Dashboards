"use client"

import { type BusinessDetails } from "@serdeo/contracts/platform"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { AiIcon, ClockIcon, RepeatIcon, ShowIcon } from "@serdeo/ui/icons"
import { ActionMenu } from "@serdeo/ui/patterns/action-menu"
import { useCan } from "@/shared/auth"
import { CreditsForm, PlanForm, TrialForm, ViewAsForm } from "./business-forms"

const forms = {
  view: ViewAsForm,
  plan: PlanForm,
  trial: TrialForm,
  credits: CreditsForm,
}

/** Everything else Serdeo staff can do with a business. */
export function BusinessMenu({ business }: { business: BusinessDetails }) {
  const t = useTranslations("admin.actions")
  const can = useCan()
  const manage = can("platform.business.manage")
  const { status, assistant } = business
  const [open, setOpen] = useState<keyof typeof forms>()
  const Form = open && forms[open]

  const item = (id: keyof typeof forms, icon: typeof ShowIcon) => ({
    label: t(`${id}.action`),
    icon,
    onSelect: () => setOpen(id),
  })

  return (
    <>
      <ActionMenu
        actions={[
          can("platform.business.view-as") && item("view", ShowIcon),
          manage && status !== "cancelled" && item("plan", RepeatIcon),
          manage &&
            (status === "trial" || status === "ended") &&
            item("trial", ClockIcon),
          manage && assistant.limit > 0 && item("credits", AiIcon),
        ]}
      />
      <Dialog open={!!open} onOpenChange={() => setOpen(undefined)}>
        <DialogContent>
          {Form && (
            <Form business={business} onDone={() => setOpen(undefined)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
