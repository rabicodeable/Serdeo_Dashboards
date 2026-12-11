import { cn } from "cn"

/** The mark and the name. The name is a brand and is the same in every language. */
export const Logo = ({ className }: { className?: string }) => (
  <span
    dir="ltr"
    className={cn(
      "inline-flex items-center gap-2.5 text-lg font-semibold",
      className,
    )}
  >
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8">
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M21 11.5c-.9-1.6-2.7-2.5-5-2.5-2.9 0-5 1.4-5 3.6 0 4.9 10.2 2 10.2 7 0 2.2-2.2 3.6-5.2 3.6-2.5 0-4.5-1-5.3-2.8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
    {"Serdeo"}
  </span>
)
