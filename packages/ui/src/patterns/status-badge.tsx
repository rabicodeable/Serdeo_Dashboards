import { cn } from "cn"
import { type ReactNode } from "react"

export const toneColours = {
  neutral: "bg-secondary text-neutral-ink",
  amber: "bg-amber-soft text-amber-ink",
  blue: "bg-blue-soft text-blue-ink",
  violet: "bg-violet-soft text-violet-ink",
  green: "bg-green-soft text-green-ink",
  red: "bg-red-soft text-red-ink",
}

export type Tone = keyof typeof toneColours

/** Always words, with colour as a help. */
export const StatusBadge = ({
  tone,
  children,
}: {
  tone: Tone
  children: ReactNode
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.8125rem] leading-5 font-medium whitespace-nowrap before:size-1.5 before:rounded-full before:bg-current",
      toneColours[tone],
    )}
  >
    {children}
  </span>
)
