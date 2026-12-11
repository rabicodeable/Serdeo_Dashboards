"use client"

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"
import { type ComponentProps } from "react"

const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogClose = DialogPrimitive.Close

/** A bottom sheet on phones, a centred window from tablet up. */
function DialogContent({ className, ...props }: DialogPrimitive.Popup.Props) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-sidebar/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "fixed z-50 flex max-h-[90dvh] flex-col overflow-hidden bg-popover text-popover-foreground shadow-2xl outline-none",
          "max-sm:inset-x-0 max-sm:bottom-0 max-sm:rounded-t-2xl max-sm:pb-safe max-sm:transition-transform max-sm:duration-300 max-sm:ease-out max-sm:data-ending-style:translate-y-full max-sm:data-starting-style:translate-y-full",
          "sm:inset-x-0 sm:top-1/2 sm:mx-auto sm:w-full sm:max-w-md sm:-translate-y-1/2 sm:rounded-2xl sm:transition sm:duration-150 sm:data-ending-style:scale-95 sm:data-ending-style:opacity-0 sm:data-starting-style:scale-95 sm:data-starting-style:opacity-0",
          className,
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  )
}

/** The small bar that tells phone users this sheet slides. */
function DialogHandle() {
  return (
    <span
      aria-hidden="true"
      className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-input sm:hidden"
    />
  )
}

function DialogBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 overflow-y-auto p-5 sm:p-6",
        className,
      )}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex shrink-0 gap-2 border-t bg-muted/60 px-5 py-3.5 max-sm:*:flex-1 sm:justify-end sm:px-6",
        className,
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      className={cn("text-base leading-6 font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHandle,
  DialogTitle,
  DialogTrigger,
}
