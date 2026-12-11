"use client"

import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { cn } from "cn"

import { Spinner } from "@serdeo/ui/components/spinner"
import { ErrorIcon, InfoIcon, SuccessIcon } from "@serdeo/ui/icons"
import { CloseIcon } from "@serdeo/ui/marks"
import { useUi } from "@serdeo/ui/patterns/ui-provider"

const manager = ToastPrimitive.createToastManager()

type Message = {
  title: string
  description?: string
  action?: { label: string; run: () => void }
}

const show = (
  type: string,
  { title, description, action }: Message,
  stays: boolean,
) => {
  const id = manager.add({
    type,
    title,
    description,
    timeout: stays || action ? 0 : 5000,
    priority: type === "error" ? "high" : "low",
    actionProps: action && {
      children: action.label,
      onClick: () => {
        manager.close(id)
        action.run()
      },
    },
  })
  return id
}

/** Short results. Errors, and messages with a button, stay until they are closed. */
export const toast = {
  success: (message: Message) => show("success", message, false),
  info: (message: Message) => show("info", message, false),
  error: (message: Message) => show("error", message, true),
  close: (id: string) => manager.close(id),
}

const icons: Record<string, React.ReactNode> = {
  success: <SuccessIcon filled className="text-primary" />,
  info: <InfoIcon filled className="text-muted-foreground" />,
  error: <ErrorIcon filled className="text-destructive" />,
  loading: <Spinner />,
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()
  const { labels } = useUi()

  return toasts.map((item) => (
    <ToastPrimitive.Root
      key={item.id}
      toast={item}
      swipeDirection={["up", "down", "right", "left"]}
      className={cn(
        "flex items-start gap-3 rounded-xl border bg-popover p-3.5 shadow-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        "transition duration-200 data-ending-style:-translate-y-2 data-ending-style:opacity-0 data-limited:hidden data-starting-style:-translate-y-4 data-starting-style:opacity-0",
      )}
    >
      {icons[item.type ?? "info"]}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        <ToastPrimitive.Title className="text-sm font-medium" />
        <ToastPrimitive.Description className="text-sm text-muted-foreground" />
        <ToastPrimitive.Action className="mt-1 rounded text-sm font-medium text-primary hover:underline" />
      </div>
      <ToastPrimitive.Close
        aria-label={labels.close}
        className="relative rounded text-muted-foreground after:absolute after:-inset-3 hover:text-foreground"
      >
        <CloseIcon className="size-4" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  ))
}

export function Toaster() {
  return (
    <ToastPrimitive.Provider toastManager={manager} limit={3}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport className="fixed inset-x-4 top-[max(1rem,env(safe-area-inset-top))] z-60 flex flex-col gap-2.5 outline-none sm:start-auto sm:top-auto sm:bottom-6 sm:w-92">
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}
