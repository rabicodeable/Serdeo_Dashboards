"use client"

import { type FormEvent, type ReactNode } from "react"

import { Button } from "@serdeo/ui/components/button"
import {
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHandle,
  DialogTitle,
} from "@serdeo/ui/components/dialog"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { useUi } from "@serdeo/ui/patterns/ui-provider"
import { FormError } from "./form-error"

/** The inside of every window with a form. Put it in a DialogContent. */
export function FormWindow({
  title,
  description,
  submitLabel,
  action: { submit, pending, error },
  onCancel,
  children,
}: {
  title: string
  description?: string
  submitLabel: string
  action: {
    submit: (event: FormEvent) => void
    pending: boolean
    error?: string
  }
  onCancel: () => void
  children: ReactNode
}) {
  const { labels } = useUi()

  return (
    <form noValidate onSubmit={submit} className="flex min-h-0 flex-col">
      <DialogHandle />
      <DialogBody>
        <div>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </div>
        {children}
        <FormError message={error} />
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" disabled={pending} onClick={onCancel}>
          {labels.cancel}
        </Button>
        <ActionButton type="submit" pending={pending}>
          {submitLabel}
        </ActionButton>
      </DialogFooter>
    </form>
  )
}
