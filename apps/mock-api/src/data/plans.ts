import { type Feature } from "@serdeo/access/features"
import { type Settings } from "@serdeo/contracts/settings"

/** What each plan includes. In the real product this comes from the database. */
const included: Record<Settings["plan"]["current"], readonly Feature[]> = {
  starter: [],
  business: ["inbox", "whatsapp-campaigns", "advanced-reports"],
  pro: ["inbox", "assistant", "whatsapp-campaigns", "advanced-reports"],
}

export const featuresOf = ({ plan }: Settings) => included[plan.current]
