import { type Chat } from "@serdeo/contracts/inbox"
import { useTranslations } from "next-intl"

import { StatusBadge, type Tone } from "@serdeo/ui/patterns/status-badge"

const tones: Record<Chat["mode"], Tone> = {
  assistant: "violet",
  needs: "amber",
  team: "blue",
  closed: "neutral",
}

export const ModeBadge = ({ mode }: { mode: Chat["mode"] }) => (
  <StatusBadge tone={tones[mode]}>
    {useTranslations("inbox.mode")(mode)}
  </StatusBadge>
)
