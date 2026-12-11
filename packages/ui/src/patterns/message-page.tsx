import { type ReactNode } from "react"

/** A whole page with one message and one next step: not found, error, no access. */
export function MessagePage({
  title,
  description,
  action,
}: {
  title: ReactNode
  description: ReactNode
  action: ReactNode
}) {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-2 p-6 text-center">
      <h1 className="text-2xl font-semibold text-balance">{title}</h1>
      <p className="mb-4 max-w-[42ch] text-muted-foreground">{description}</p>
      {action}
    </main>
  )
}
