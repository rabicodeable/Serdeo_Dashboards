/*
 * Builds src/icons.tsx from Iconsax. Run: pnpm --filter @serdeo/ui icons
 * The package ships six styles per icon. We take two: line, and filled for the active state.
 */
import { createRequire } from "node:module"
import { writeFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

const iconsax = createRequire(import.meta.url)("iconsax-reactjs")

/** Our name: Iconsax name. Names say what the icon means here, not what it looks like. */
const icons = {
  Add: "Add",
  Ai: "MagicStar",
  Automation: "Flash",
  Back: "ArrowLeft",
  Business: "Buildings2",
  Calendar: "Calendar",
  Call: "Call",
  Camera: "Camera",
  ChevronDown: "ArrowDown2",
  ChevronLeft: "ArrowLeft2",
  ChevronRight: "ArrowRight2",
  ChevronUp: "ArrowUp2",
  Clock: "Clock",
  Copy: "Copy",
  Customers: "People",
  Dark: "Moon",
  Delete: "Trash",
  Driving: "Driving",
  Download: "DocumentDownload",
  Edit: "Edit2",
  Email: "Sms",
  Error: "CloseCircle",
  Filter: "Filter",
  Gps: "Gps",
  GpsOff: "GpsSlash",
  Help: "MessageQuestion",
  Hide: "EyeSlash",
  Home: "Home2",
  Light: "Sun1",
  Info: "InfoCircle",
  Invoice: "ReceiptText",
  Jobs: "Briefcase",
  Language: "Global",
  Leads: "UserSearch",
  Location: "Location",
  Lock: "Lock1",
  Marketing: "VolumeHigh",
  Menu: "HamburgerMenu",
  Message: "Messages2",
  Money: "MoneyRecive",
  More: "More",
  Notification: "Notification",
  Payment: "Card",
  Photo: "Gallery",
  Plug: "Link21",
  Pulse: "Activity",
  Quote: "DocumentText",
  Refresh: "Refresh2",
  Repeat: "Repeat",
  Reports: "Chart2",
  Search: "SearchNormal1",
  Security: "ShieldTick",
  Send: "Send2",
  Services: "Category",
  Settings: "Setting2",
  Show: "Eye",
  SignOut: "LogoutCurve",
  Subscription: "Crown1",
  Success: "TickCircle",
  System: "Monitor",
  Team: "Profile2User",
  Tracking: "Routing2",
  Upload: "DocumentUpload",
  Undo: "ArrowRotateLeft",
  User: "User",
  Warning: "Warning2",
  WhatsApp: "Whatsapp",
}

/** These point along the line of text, so they turn around in Arabic. */
const directional = [
  "Back",
  "ChevronLeft",
  "ChevronRight",
  "Send",
  "SignOut",
  "Undo",
]

const draw = (name, variant) =>
  renderToStaticMarkup(
    createElement(iconsax[name], { variant, color: "currentColor" }),
  )
    .replace(/^<svg[^>]*>|<\/svg>$/g, "")
    .replace(/-(\w)(?=[\w-]*=)/g, (_, letter) => letter.toUpperCase())
    .replace(/><\/\w+>/g, " />")

const missing = Object.values(icons).filter((name) => !iconsax[name])
if (missing.length) throw new Error(`Not in Iconsax: ${missing.join(", ")}`)

const body = Object.entries(icons).map(
  ([name, source]) => `export const ${name}Icon = createIcon(
  <>${draw(source, "Linear")}</>,
  <>${draw(source, "Bold")}</>${directional.includes(name) ? ",\n  { directional: true }" : ""}
)`,
)

writeFileSync(
  new URL("../src/icons.tsx", import.meta.url),
  `// Made by scripts/build-icons.mjs from Iconsax (MIT). Do not edit by hand.
import { createIcon } from "./lib/create-icon"

${body.join("\n\n")}
`,
)
