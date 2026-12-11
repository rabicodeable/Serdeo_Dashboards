import { useTranslations } from "next-intl"

import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { BoardSkeleton } from "./lead-board"

/** The board is what most people see first. */
export const LeadsLoading = () => (
  <div className="flex flex-col gap-4">
    <PageHeader title={useTranslations("leads")("title")} />
    <BoardSkeleton />
  </div>
)
