import { type TrackingState } from "@serdeo/contracts/tracking"
import { useTranslations } from "next-intl"

import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { stateTones } from "../model/tracking"

export function StateBadge({ state }: { state: TrackingState }) {
  const t = useTranslations("tracking.states")
  return <StatusBadge tone={stateTones[state]}>{t(state)}</StatusBadge>
}
