"use client"

import { leadMove, lostReasons, type Lead } from "@serdeo/contracts/lead"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Input } from "@serdeo/ui/components/input"
import { toast } from "@serdeo/ui/components/toast"
import { FormField, type FieldControl } from "@serdeo/ui/patterns/form-field"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useQueryClient } from "@tanstack/react-query"
import { type LeadBoard } from "@serdeo/contracts/lead"
import { moveCard, moveLead, useRefreshLeads } from "../api/leads"

const presets: readonly string[] = lostReasons.filter((r) => r !== "other")

/** A suggested reason is saved as its key, so it shows in either language. */
export function useReasonLabel() {
  const t = useTranslations("leads.lost.reasons")
  return (reason: string) =>
    presets.includes(reason)
      ? t(reason as (typeof lostReasons)[number])
      : reason
}

/** Suggested reasons as pills. "Other reason" asks for it in words. */
export function LostReasonInput({
  value,
  onChange,
  onBlur,
  name,
  id,
  ref,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}: Omit<FieldControl, "value" | "onChange"> & {
  value: string
  onChange: (value: string) => void
}) {
  const t = useTranslations("leads.lost")
  const [custom, setCustom] = useState(!!value && !presets.includes(value))
  const chosen = custom ? "other" : value

  return (
    <div className="flex flex-col gap-3">
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className="flex flex-wrap gap-2"
      >
        {lostReasons.map((reason, index) => (
          <label key={reason} className="relative">
            <input
              ref={index === 0 ? ref : undefined}
              type="radio"
              name={name}
              value={reason}
              checked={chosen === reason}
              onChange={() => {
                setCustom(reason === "other")
                onChange(reason === "other" ? "" : reason)
              }}
              onBlur={onBlur}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span className="inline-flex h-9 items-center rounded-full border border-input bg-card px-3.5 text-[0.8125rem] font-medium transition-colors peer-checked:border-primary peer-checked:bg-accent peer-checked:text-accent-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
              {t(`reasons.${reason}`)}
            </span>
          </label>
        ))}
      </div>
      {custom && (
        <Input
          aria-label={t("other")}
          placeholder={t("other")}
          autoComplete="off"
          maxLength={200}
          autoFocus
          dir="auto"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid}
        />
      )}
    </div>
  )
}

/** Opens when a card is moved to Lost. The card moves only once a reason is saved. */
export function LostForm({ lead, onDone }: { lead: Lead; onDone: () => void }) {
  const t = useTranslations("leads")
  const refresh = useRefreshLeads()
  const cache = useQueryClient()
  const form = useAppForm(leadMove, { status: "lost", lostReason: "" })
  const action = useFormAction(form, {
    send: (input) => moveLead(lead.id, input),
    onSuccess: () => {
      cache.setQueriesData<LeadBoard>(
        { queryKey: ["leads", "board"] },
        (board) => board && moveCard(board, lead.id, "lost"),
      )
      void refresh()
      toast.success({
        title: t("board.moved", { name: lead.name, status: t("status.lost") }),
      })
      onDone()
    },
  })

  return (
    <FormWindow
      title={t("lost.title", { name: lead.name })}
      description={t("lost.text")}
      submitLabel={t("lost.save")}
      action={action}
      onCancel={onDone}
    >
      <FormField
        control={form.control}
        name="lostReason"
        label={t("form.lostReason")}
      >
        {(field) => <LostReasonInput {...field} />}
      </FormField>
    </FormWindow>
  )
}
