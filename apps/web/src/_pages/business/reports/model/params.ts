import { reportRanges } from "@serdeo/contracts/report"
import { createLoader, parseAsStringLiteral } from "nuqs/server"

export const reportTabs = ["money", "bookings", "team", "customers"] as const

export const reportParams = {
  tab: parseAsStringLiteral(reportTabs).withDefault("money"),
  range: parseAsStringLiteral(reportRanges).withDefault("30"),
}

export const loadReportParams = createLoader(reportParams)
