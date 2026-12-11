"use client"

import { approveQuoteInput, type quoteAnswer } from "@serdeo/contracts/billing"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { Controller } from "react-hook-form"
import { type z } from "zod"

import { Button } from "@serdeo/ui/components/button"
import { Checkbox } from "@serdeo/ui/components/checkbox"
import { FieldError } from "@serdeo/ui/components/field"
import { Input } from "@serdeo/ui/components/input"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { ConfirmDialog } from "@serdeo/ui/patterns/confirm-dialog"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { Section } from "@serdeo/ui/patterns/section"
import { answerQuote, customerDocumentQuery } from "@/entities/billing"
import { useAction } from "@/shared/api"
import { FormError, useAppForm, useFormAction } from "@/shared/form"

/** The customer signs with their name, asks for changes, or says no. */
export function AnswerQuote({
  token,
  chosen,
}: {
  token: string
  chosen: string[]
}) {
  const t = useTranslations("billing.public")
  const cache = useQueryClient()
  const [open, setOpen] = useState<"changes" | "decline">()

  const send = (input: z.input<typeof quoteAnswer>) => answerQuote(token, input)
  const onSuccess = (updated: Awaited<ReturnType<typeof send>>) => {
    cache.setQueryData(customerDocumentQuery(token).queryKey, updated)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const form = useAppForm(approveQuoteInput, {
    name: "",
    accepted: false,
    chosen: [],
  })
  const approve = useFormAction(form, {
    send: (input) => send({ ...input, chosen, answer: "approve" }),
    onSuccess,
  })
  const { mutateAsync } = useAction({ mutationFn: send, onSuccess })

  return (
    <Section title={t("answer")} className="print:hidden">
      <form
        noValidate
        onSubmit={approve.submit}
        className="flex flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="name"
          label={t("name")}
          description={t("nameHelp")}
        >
          {(field) => <Input autoComplete="name" {...field} />}
        </FormField>
        <Controller
          control={form.control}
          name="accepted"
          render={({ field: { value, onChange, ref }, fieldState }) => (
            <div>
              <label className="flex w-fit cursor-pointer items-center gap-2.5">
                <Checkbox
                  ref={ref}
                  checked={value}
                  onCheckedChange={onChange}
                  aria-invalid={fieldState.invalid}
                />
                {t("accept")}
              </label>
              {fieldState.error && (
                <FieldError className="mt-1.5">
                  {fieldState.error.message}
                </FieldError>
              )}
            </div>
          )}
        />
        <FormError message={approve.error} />
        <div className="flex gap-2 max-sm:flex-col">
          <ActionButton type="submit" pending={approve.pending}>
            {t("approve")}
          </ActionButton>
          <Button variant="outline" onClick={() => setOpen("changes")}>
            {t("askChanges")}
          </Button>
          <Button variant="ghost" onClick={() => setOpen("decline")}>
            {t("decline")}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={open === "changes"}
        onOpenChange={(next) => setOpen(next ? "changes" : undefined)}
        title={t("askChanges")}
        description={t("askChangesText")}
        confirmLabel={t("askChangesSend")}
        reasonLabel={t("askChangesLabel")}
        onConfirm={(message) => mutateAsync({ answer: "changes", message })}
      />
      <ConfirmDialog
        open={open === "decline"}
        onOpenChange={(next) => setOpen(next ? "decline" : undefined)}
        title={t("declineTitle")}
        description={t("declineText")}
        confirmLabel={t("decline")}
        destructive
        onConfirm={() => mutateAsync({ answer: "decline" })}
      />
    </Section>
  )
}
