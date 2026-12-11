import { createIcon } from "./create-icon"

const stroke = {
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

/* Plain marks that Iconsax does not have without a circle around them. */

const tick = <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />
export const TickIcon = createIcon(tick, tick)

const close = <path d="m6.5 6.5 11 11m0-11-11 11" {...stroke} />
export const CloseIcon = createIcon(close, close)

const spinner = <path d="M12 3a9 9 0 1 0 9 9" {...stroke} strokeWidth={2.5} />
export const SpinnerIcon = createIcon(spinner, spinner)
