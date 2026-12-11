"use client"

import { type Localized } from "@serdeo/contracts/fields"
import Link from "next/link"

import { rowLink } from "@serdeo/ui/patterns/data-table"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

/** The name of a business in a list. The whole row opens its page. */
export function BusinessLink({
  business: { id, name },
}: {
  business: { id: string; name: Localized }
}) {
  const format = useFormat()

  return (
    <Link href={routes.business(id)} className={rowLink}>
      <bdi>{format.name(name)}</bdi>
    </Link>
  )
}
