"use client"

import { type Route } from "next"
import { usePathname, useRouter } from "next/navigation"
import { type ReactNode } from "react"

import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Segmented } from "@serdeo/ui/patterns/segmented"

/** The top of a page that has a few parts, each with its own address. */
export function PartsHeader({
  title,
  description,
  label,
  parts,
  action,
}: {
  title: string
  description: string
  /** Names the group of parts for screen readers. */
  label: string
  /** The value is the address. */
  parts: readonly { value: string; label: string }[]
  /** The main button. Near the thumb on phones. */
  action?: ReactNode
}) {
  const router = useRouter()
  const path = usePathname()

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={action && <div className="max-md:hidden">{action}</div>}
      />
      <Segmented
        label={label}
        options={parts}
        value={path}
        onChange={(next) => router.push(next as Route)}
      />
      {action && <FloatingAction>{action}</FloatingAction>}
    </>
  )
}
