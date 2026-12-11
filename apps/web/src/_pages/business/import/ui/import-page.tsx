import { requirePermission } from "@/shared/auth/index.server"
import { pageTitle } from "@/shared/i18n/index.server"
import { ImportView } from "./import-view"

export const generateMetadata = pageTitle("customers.import.title")

export async function ImportPage() {
  await requirePermission("customer.manage")
  return <ImportView />
}
