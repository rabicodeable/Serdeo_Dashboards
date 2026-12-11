import { cn } from "cn"
import Link from "next/link"
import { type ComponentProps } from "react"

import { buttonVariants } from "@serdeo/ui/components/button"

type Look = Parameters<typeof buttonVariants>[0]

/** Looks like a button, works like a link. */
export const LinkButton = ({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> &
  Pick<NonNullable<Look>, "variant" | "size">) => (
  <Link
    className={cn(buttonVariants({ variant, size }), className)}
    {...props}
  />
)
