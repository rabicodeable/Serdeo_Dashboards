/**
 * Parts of the product that a plan may or may not include.
 * The API says which ones a business has. Code never asks for the name of a plan.
 */
export const features = [
  "inbox",
  "assistant",
  "whatsapp-campaigns",
  "advanced-reports",
] as const

export type Feature = (typeof features)[number]
