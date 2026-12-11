"use client"

import { BackIcon } from "@serdeo/ui/icons"
import { useUi } from "@serdeo/ui/patterns/ui-provider"
import { type ComponentProps } from "react"

import { LinkButton } from "./link-button"

export function BackLink({
  href,
}: Pick<ComponentProps<typeof LinkButton>, "href">) {
  const { labels } = useUi()

  return (
    <LinkButton
      href={href}
      variant="ghost"
      size="icon"
      aria-label={labels.back}
      className="-ms-2"
    >
      <BackIcon />
    </LinkButton>
  )
}
