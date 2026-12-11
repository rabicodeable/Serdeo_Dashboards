import { cva, type VariantProps } from "class-variance-authority"
import { type ReactNode } from "react"

const statusBadge = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.8125rem] leading-5 font-medium whitespace-nowrap before:size-1.5 before:rounded-full before:bg-current",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-[#46555e]",
        amber: "bg-[#fdf1dc] text-[#8a4b00]",
        blue: "bg-[#e8f0fc] text-[#1d4fa8]",
        violet: "bg-[#efedfb] text-[#4a3fb5]",
        green: "bg-[#e1f5ea] text-[#11663c]",
        red: "bg-[#fdeceb] text-[#b42318]",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
)

export type Tone = NonNullable<VariantProps<typeof statusBadge>["tone"]>

/** Always words, with colour as a help. */
export const StatusBadge = ({
  tone,
  children,
}: {
  tone: Tone
  children: ReactNode
}) => <span className={statusBadge({ tone })}>{children}</span>
