import "server-only"

import { can, type Permission } from "@serdeo/access/permissions"
import { session } from "@serdeo/contracts/auth"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { cache } from "react"

import { api, errorCode } from "@/shared/api"
import { pathHeader, routes } from "@/shared/routes"

/** The signed-in user, or null. Asked once per request. */
export const getSession = cache(async () => {
  try {
    return await api(session, "/session")
  } catch (error) {
    if (errorCode(error) === "unauthenticated") return null
    throw error
  }
})

export async function requireSession() {
  const found = await getSession()
  if (found) return found

  const path = (await headers()).get(pathHeader) ?? routes.home
  redirect(`${routes.signIn}?next=${encodeURIComponent(path)}`)
}

/** First line of every private page. The API checks again for each request. */
export async function requirePermission(permission: Permission) {
  const found = await requireSession()
  // Not "no access": other people need not know that the page exists
  if (!can(found, permission)) notFound()
  return found
}
