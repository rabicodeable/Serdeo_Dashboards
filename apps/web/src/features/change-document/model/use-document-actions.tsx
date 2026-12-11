"use client"

import { type DocumentKind } from "@serdeo/contracts/billing"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useState, type ReactNode } from "react"

import { type Messages } from "@serdeo/i18n/messages"
import { toast } from "@serdeo/ui/components/toast"
import { type Icon } from "@serdeo/ui/lib/create-icon"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { ActionMenu } from "@serdeo/ui/patterns/action-menu"
import { ConfirmDialog } from "@serdeo/ui/patterns/confirm-dialog"
import { changeDocument, deleteDocument } from "@/entities/billing"
import { useAction } from "@/shared/api"
import { routes } from "@/shared/routes"

type StepId = keyof Messages["billing"]["steps"]

export type Step = {
  id: StepId
  icon: Icon
  when: boolean
  /** A button. Other steps are in the menu. */
  main?: boolean
  quiet?: boolean
  destructive?: boolean
  /** No question first, because it changes nothing the user could regret. */
  instant?: boolean
  /** Ask for a reason or a name, with the text `steps.<id>.reason`. */
  reason?: boolean
  /** Opens something else instead of changing the document. */
  onSelect?: () => void
}

/** Turns a list of steps into buttons, a menu and the windows that ask first. */
export function useDocumentActions(
  kind: DocumentKind,
  document: { id: string; number: string; customer: { name: string } },
  allSteps: Step[],
) {
  const t = useTranslations("billing")
  const router = useRouter()
  const cache = useQueryClient()
  const [open, setOpen] = useState<StepId>()

  const steps = allSteps.filter(({ when }) => when)
  const names = {
    number: document.number || t("paper.draft"),
    customer: document.customer.name,
  }
  // Every step has these texts. The type only knows the first one
  const text = (id: StepId, part: "action" | "title" | "text" | "done") =>
    t(`steps.${id}.${part}` as "steps.send.title", names)

  const { mutateAsync, mutate, isPending, variables } = useAction({
    mutationFn: ({ id, reason }: { id: StepId; reason?: string }) =>
      id === "delete"
        ? deleteDocument(kind, document.id)
        : changeDocument(kind, document.id, id, { reason }),
    onSuccess: async (next, { id }) => {
      toast.success({ title: text(id, "done") })
      if (next.id !== document.id) {
        const isQuote = next.kind === "quotes"
        if (!next.id) router.replace(isQuote ? routes.quotes : routes.invoices)
        else
          router.push(isQuote ? routes.quote(next.id) : routes.invoice(next.id))
      }
      // Money changes jobs, customers and the home page too
      await cache.invalidateQueries({
        predicate: ({ queryKey }) =>
          id !== "delete" || !queryKey.includes(document.id),
      })
    },
  })

  const run = ({ id, instant, onSelect }: Step) =>
    onSelect ? onSelect() : instant ? mutate({ id }) : setOpen(id)

  const main = steps.filter((step) => step.main)
  const buttons: ReactNode = main.length
    ? main.map((step) => (
        <ActionButton
          key={step.id}
          variant={step.quiet ? "outline" : "default"}
          pending={isPending && variables.id === step.id}
          onClick={() => run(step)}
        >
          <step.icon />
          {text(step.id, "action")}
        </ActionButton>
      ))
    : null

  return {
    buttons,
    menu: (
      <ActionMenu
        actions={steps
          .filter((step) => !step.main)
          .map((step) => ({
            label: text(step.id, "action"),
            icon: step.icon,
            destructive: step.destructive,
            onSelect: () => run(step),
          }))}
      />
    ),
    windows: steps
      .filter(({ instant, onSelect }) => !instant && !onSelect)
      .map(({ id, destructive, reason }) => (
        <ConfirmDialog
          key={id}
          open={open === id}
          onOpenChange={(next) => setOpen(next ? id : undefined)}
          title={text(id, "title")}
          description={text(id, "text")}
          confirmLabel={text(id, "action")}
          destructive={destructive}
          reasonLabel={
            reason ? t(`steps.${id}.reason` as "steps.void.reason") : undefined
          }
          onConfirm={(value) => mutateAsync({ id, reason: value })}
        />
      )),
  }
}
