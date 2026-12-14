"use client"

import { cn } from "cn"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Spinner } from "@serdeo/ui/components/spinner"
import { SendIcon } from "@serdeo/ui/icons"

const looks = {
  own: "self-end rounded-ee-sm bg-primary text-primary-foreground",
  other: "self-start rounded-es-sm bg-secondary",
  note: "self-end rounded-ee-sm bg-amber-soft text-amber-ink",
}

export const Bubble = ({
  side,
  meta,
  children,
}: {
  side: keyof typeof looks
  /** Who and when, below the text. */
  meta?: ReactNode
  children: string
}) => (
  <div
    className={cn(
      "max-w-[85%] rounded-2xl px-3.5 py-2 wrap-anywhere whitespace-pre-line md:max-w-[75%]",
      looks[side],
    )}
  >
    <p dir="auto">{children}</p>
    {meta && <p className="mt-0.5 text-xs opacity-90">{meta}</p>}
  </div>
)

/** Something that happened, between the messages. */
export const ChatEvent = ({ children }: { children: ReactNode }) => (
  <p className="self-center text-center text-[0.8125rem] text-muted-foreground">
    {children}
  </p>
)

/** Messages from old to new. Stays at the newest one. */
export function Conversation({
  label,
  size,
  className,
  children,
}: {
  label: string
  /** The number of messages. A new one scrolls into view. */
  size: number
  className?: string
  children: ReactNode
}) {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    void end.current?.scrollIntoView({ block: "nearest" })
  }, [size])

  return (
    <div
      role="log"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "flex flex-col gap-3 overflow-y-auto p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
        className,
      )}
    >
      {children}
      <div ref={end} className="max-md:scroll-mb-36" />
    </div>
  )
}

/** Enter sends on a computer. On a phone the button does, and Enter is a new line. */
export function Composer({
  label,
  sendLabel,
  disabled = false,
  onSend,
}: {
  label: string
  sendLabel: string
  disabled?: boolean
  /** The text stays when this fails, so nothing is lost. */
  onSend: (text: string) => Promise<unknown>
}) {
  const [text, setText] = useState("")
  const [pending, setPending] = useState(false)

  const send = async () => {
    const ready = text.trim()
    if (!ready || pending) return
    setPending(true)
    try {
      await onSend(ready)
      setText("")
    } catch {
      // The action shows its own error
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
    >
      <textarea
        dir="auto"
        rows={1}
        maxLength={2000}
        aria-label={label}
        placeholder={label}
        disabled={disabled}
        value={text}
        onChange={({ target }) => setText(target.value)}
        onKeyDown={(event) => {
          const enter = event.key === "Enter" && !event.shiftKey
          const typing = event.nativeEvent.isComposing
          if (enter && !typing && matchMedia("(pointer: fine)").matches) {
            event.preventDefault()
            void send()
          }
        }}
        className="field-sizing-content max-h-36 min-h-(--control) w-full resize-none rounded-2xl border border-input bg-card px-4 py-2.5 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 md:py-2 md:text-sm"
      />
      <Button
        type="submit"
        size="icon"
        aria-label={sendLabel}
        disabled={disabled || pending || !text.trim()}
        className="shrink-0 rounded-full"
      >
        {pending ? <Spinner /> : <SendIcon className="rtl:-scale-x-100" />}
      </Button>
    </form>
  )
}
