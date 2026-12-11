"use client"

import { useRef, useState, type ReactNode } from "react"

import { Button } from "@serdeo/ui/components/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHandle,
  DialogTitle,
} from "@serdeo/ui/components/dialog"
import { Field, FieldError, FieldLabel } from "@serdeo/ui/components/field"
import { Textarea } from "@serdeo/ui/components/textarea"
import { ActionButton } from "./action-button"
import { useUi } from "./ui-provider"

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Names the thing: "Cancel J-0579?" */
  title: string
  /** Says what happens next. */
  description: string
  /** Says the result: "Cancel job", never "OK". */
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
  /** Set to ask for a reason. The text is given to onConfirm. */
  reasonLabel?: string
  children?: ReactNode
  /** The window closes when this finishes, and stays open if it fails. */
  onConfirm: (reason: string) => Promise<unknown>
}

/** Only for serious actions. Offer "Undo" instead when the action can be reversed. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  reasonLabel,
  children,
  onConfirm,
}: ConfirmDialogProps) {
  const { labels } = useUi()
  const [pending, setPending] = useState(false)
  const [reason, setReason] = useState("")
  const [missing, setMissing] = useState(false)
  const reasonInput = useRef<HTMLTextAreaElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)

  const change = (next: boolean) => {
    if (pending) return
    setReason("")
    setMissing(false)
    onOpenChange(next)
  }

  const confirm = async () => {
    if (reasonLabel && !reason.trim()) {
      setMissing(true)
      reasonInput.current?.focus()
      return
    }
    setPending(true)
    try {
      await onConfirm(reason.trim())
      setReason("")
      onOpenChange(false)
    } catch {
      // The action reports its own error. The text is kept so nothing is lost
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent
        // A dangerous button never starts with the focus
        initialFocus={reasonLabel ? reasonInput : destructive ? cancel : true}
      >
        <DialogHandle />
        <DialogBody>
          <div className="flex flex-col gap-1">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </div>
          {children}
          {reasonLabel && (
            <Field data-invalid={missing}>
              <FieldLabel htmlFor="confirm-reason">{reasonLabel}</FieldLabel>
              <Textarea
                ref={reasonInput}
                id="confirm-reason"
                maxLength={500}
                value={reason}
                aria-invalid={missing}
                aria-describedby={missing ? "confirm-reason-note" : undefined}
                onChange={(event) => {
                  setReason(event.target.value)
                  setMissing(false)
                }}
              />
              {missing && (
                <FieldError id="confirm-reason-note">
                  {labels.reasonRequired}
                </FieldError>
              )}
            </Field>
          )}
        </DialogBody>
        <DialogFooter>
          <Button
            ref={cancel}
            variant="outline"
            disabled={pending}
            onClick={() => change(false)}
          >
            {cancelLabel ?? labels.cancel}
          </Button>
          <ActionButton
            variant={destructive ? "destructive" : "default"}
            pending={pending}
            onClick={() => void confirm()}
          >
            {confirmLabel}
          </ActionButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
