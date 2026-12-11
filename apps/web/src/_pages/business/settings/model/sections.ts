import {
  BusinessIcon,
  CalendarIcon,
  ClockIcon,
  InvoiceIcon,
  PlugIcon,
  SecurityIcon,
  SubscriptionIcon,
} from "@serdeo/ui/icons"

/** Every settings page. The order is the order in the menu. */
export const sections = {
  profile: BusinessIcon,
  hours: ClockIcon,
  booking: CalendarIcon,
  documents: InvoiceIcon,
  connections: PlugIcon,
  plan: SubscriptionIcon,
  security: SecurityIcon,
}

export type Section = keyof typeof sections

export const isSection = (name: string): name is Section =>
  Object.hasOwn(sections, name)
