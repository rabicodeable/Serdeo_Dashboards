import { can } from "@serdeo/access/permissions"
import { redirect } from "next/navigation"

import { requireSession } from "@/shared/auth/index.server"
import { routes } from "@/shared/routes"

/** Everyone starts here and lands on their own dashboard. */
export default async function Home() {
  const session = await requireSession()
  redirect(
    can(session, "platform.overview.view") ? routes.admin : routes.dashboard,
  )
}
