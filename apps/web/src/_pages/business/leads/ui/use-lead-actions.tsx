"use client"

import {
  type convertTargets,
  type Lead,
  type LeadStatus,
} from "@serdeo/contracts/lead"
import { type Route } from "next"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { toast } from "@serdeo/ui/components/toast"
import { CreateJobForm } from "@/features/create-job"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { routes } from "@/shared/routes"
import { convertLead, useMoveLead, useRefreshLeads } from "../api/leads"
import { LeadForm } from "./lead-form"
import { LostForm } from "./lost-reason"

type Target = (typeof convertTargets)[number]

type Open =
  | { kind: "edit"; lead?: Lead }
  | { kind: "lost"; lead: Lead }
  | { kind: "job"; customerId: string }

export type LeadActions = ReturnType<typeof useLeadActions>["actions"]

/** Every change to a lead, for the board and the list, with the windows they open. */
export function useLeadActions() {
  const t = useTranslations("leads")
  const router = useRouter()
  const can = useCan()
  const refresh = useRefreshLeads()
  const [open, setOpen] = useState<Open>()
  const moving = useMoveLead()
  const close = () => setOpen(undefined)

  const converting = useAction({
    mutationFn: ({ lead, to }: { lead: Lead; to: Target }) =>
      convertLead(lead.id, to),
    onSuccess: ({ customerId }, { lead, to }) => {
      void refresh()
      if (to === "quote") {
        router.push(`${routes.newQuote}?customer=${customerId}` as Route)
      } else if (to === "job") {
        setOpen({ kind: "job", customerId })
      } else {
        toast.success({ title: t("converted", { name: lead.name }) })
      }
    },
  })

  const allowed = {
    manage: can("lead.manage"),
    customer: can("customer.manage"),
    quote: can("customer.manage") && can("quote.manage"),
    job: can("customer.manage") && can("job.manage"),
  }

  const actions = {
    allowed,
    /** The lead's id while it is being converted. */
    busy: converting.isPending ? converting.variables.lead.id : undefined,
    create: () => setOpen({ kind: "edit" }),
    open: (lead: Lead) => setOpen({ kind: "edit", lead }),
    move: (lead: Lead, status: LeadStatus) => {
      if (lead.status === status) return
      if (status === "lost") setOpen({ kind: "lost", lead })
      else moving.mutate({ id: lead.id, status })
    },
    convert: (lead: Lead, to: Target) => {
      close()
      converting.mutate({ lead, to })
    },
  }

  const dialogs = (
    <Dialog open={!!open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-lg">
        {open?.kind === "edit" && (
          <LeadForm lead={open.lead} actions={actions} onDone={close} />
        )}
        {open?.kind === "lost" && <LostForm lead={open.lead} onDone={close} />}
        {open?.kind === "job" && (
          <CreateJobForm customerId={open.customerId} onCancel={close} />
        )}
      </DialogContent>
    </Dialog>
  )

  return { actions, dialogs }
}
