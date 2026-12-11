import Link from "next/link"
import { type ComponentProps } from "react"

/** "See all", in the corner of a section. */
export const MoreLink = (props: ComponentProps<typeof Link>) => (
  <Link
    className="rounded text-[0.8125rem] font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
    {...props}
  />
)
