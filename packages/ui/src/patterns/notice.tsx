import { cn } from "cn"
import { type ReactNode } from "react"

import { ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from "@serdeo/ui/icons"
import { toneColours } from "./status-badge"

const looks = {
  info: [InfoIcon, toneColours.blue],
  success: [SuccessIcon, toneColours.green],
  warning: [WarningIcon, toneColours.amber],
  error: [ErrorIcon, toneColours.red],
} as const

/** One important line above the content: what happened and what to do. */
export function Notice({
  tone,
  title,
  children,
  action,
}: {
  tone: keyof typeof looks
  title?: ReactNode
  children?: ReactNode
  action?: ReactNode
}) {
  const [Glyph, look] = looks[tone]

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-xl p-4 print:hidden",
        look,
      )}
    >
      <Glyph filled className="size-6 shrink-0 self-start" />
      <div className="min-w-0 flex-1 basis-56">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div>{children}</div>}
      </div>
      {action}
    </div>
  )
}
