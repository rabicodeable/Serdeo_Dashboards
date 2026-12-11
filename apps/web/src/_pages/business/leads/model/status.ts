import { type Lead } from "@serdeo/contracts/lead"
import { type Tone } from "@serdeo/ui/patterns/status-badge"

/** Still being worked on: not won and not lost. */
export const isOpen = ({ status }: Pick<Lead, "status">) =>
  status !== "won" && status !== "lost"

/** Badge colour of each status, the same on the board and the list. */
export const tones: Record<Lead["status"], Tone> = {
  new: "blue",
  contacted: "violet",
  quoted: "amber",
  won: "green",
  lost: "neutral",
}
