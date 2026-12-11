"use client"

import { type JobDetails, type JobStatus } from "@serdeo/contracts/job"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { toast } from "@serdeo/ui/components/toast"
import { SendIcon, UndoIcon } from "@serdeo/ui/icons"
import { CloseIcon } from "@serdeo/ui/marks"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { ActionMenu } from "@serdeo/ui/patterns/action-menu"
import { ConfirmDialog } from "@serdeo/ui/patterns/confirm-dialog"
import { changeJob, jobQueries, type JobAction } from "@/entities/job"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"

const cancellable: JobStatus[] = [
  "awaiting",
  "confirmed",
  "scheduled",
  "progress",
  "hold",
]

/** What the user may do with this job now. The page decides where the parts go. */
export function useJobActions(job: JobDetails) {
  const t = useTranslations("jobs")
  const can = useCan()
  const format = useFormat()
  const cache = useQueryClient()
  const [open, setOpen] = useState<"approve" | "sendBack" | "cancel">()

  const names = { number: job.number, customer: job.customer.name }
  const done = {
    approve: "approve.done",
    "send-back": "sendBack.done",
    remind: "remind.done",
    cancel: "cancel.done",
  } as const

  const { mutate, mutateAsync, isPending } = useAction({
    mutationFn: ({ action, reason }: { action: JobAction; reason?: string }) =>
      changeJob(job.id, action, reason),
    onSuccess: (updated, { action }) => {
      cache.setQueryData(jobQueries.details(job.id).queryKey, updated)
      void cache.invalidateQueries({ queryKey: [...jobQueries.all, "list"] })
      toast.success({ title: t(done[action], names) })
    },
  })

  const toCheck = can("job.approve") && job.status === "review"
  const toPay = can("job.approve") && job.status === "completed"

  const window = (name: NonNullable<typeof open>) => ({
    open: open === name,
    onOpenChange: (next: boolean) => setOpen(next ? name : undefined),
    title: t(`${name}.title`, names),
    confirmLabel: t(`${name}.action`),
  })

  return {
    /** The next step. Null when there is nothing to do. */
    main: toCheck ? (
      <>
        <ActionButton variant="outline" onClick={() => setOpen("sendBack")}>
          <UndoIcon />
          {t("sendBack.action")}
        </ActionButton>
        <ActionButton onClick={() => setOpen("approve")}>
          <SendIcon />
          {t("approve.action")}
        </ActionButton>
      </>
    ) : toPay ? (
      <ActionButton
        pending={isPending}
        onClick={() => mutate({ action: "remind" })}
      >
        <SendIcon />
        {t("remind.action")}
      </ActionButton>
    ) : null,

    menu: (
      <ActionMenu
        actions={[
          can("job.manage") &&
            cancellable.includes(job.status) && {
              label: t("cancel.action"),
              icon: CloseIcon,
              destructive: true,
              onSelect: () => setOpen("cancel"),
            },
        ]}
      />
    ),

    windows: (
      <>
        <ConfirmDialog
          {...window("approve")}
          description={t("approve.text", {
            ...names,
            total: format.money(job.total, job.currency),
          })}
          onConfirm={() => mutateAsync({ action: "approve" })}
        />
        <ConfirmDialog
          {...window("sendBack")}
          description={t("sendBack.text")}
          reasonLabel={t("sendBack.reason")}
          onConfirm={(reason) => mutateAsync({ action: "send-back", reason })}
        />
        <ConfirmDialog
          {...window("cancel")}
          destructive
          description={t("cancel.text", names)}
          cancelLabel={t("cancel.keep")}
          reasonLabel={t("cancel.reason")}
          onConfirm={(reason) => mutateAsync({ action: "cancel", reason })}
        />
      </>
    ),
  }
}
