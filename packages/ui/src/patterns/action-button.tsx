"use client"

import { cn } from "cn"
import { type ComponentProps } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Spinner } from "@serdeo/ui/components/spinner"
import { useUi } from "./ui-provider"

/**
 * A button that keeps its size, shows progress and cannot be pressed twice.
 * A Save button leaves the focus in the field while it is pressed: an error that
 * appears on leaving the field would move the button away from under the finger.
 */
export function ActionButton({
  pending = false,
  disabled = false,
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "className"> & {
  pending?: boolean
  className?: string
}) {
  const { labels } = useUi()

  return (
    <Button
      disabled={disabled || pending}
      aria-busy={pending}
      className={cn("relative", className)}
      onMouseDown={
        props.type === "submit" ? (event) => event.preventDefault() : undefined
      }
      {...props}
    >
      <span
        className={cn("inline-flex items-center gap-2", pending && "opacity-0")}
      >
        {children}
      </span>
      {pending && <Spinner className="absolute" aria-label={labels.loading} />}
    </Button>
  )
}
