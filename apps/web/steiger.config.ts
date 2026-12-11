import fsd from "@feature-sliced/steiger-plugin"
import { defineConfig } from "steiger"

export default defineConfig([
  ...fsd.configs.recommended,
  {
    rules: {
      // _app and _pages are FSD's own names for a Next.js project
      "fsd/typo-in-layer-name": "off",
      // One use is fine while the app is being built (FRONTEND.md, section 8)
      "fsd/insignificant-slice": "off",
    },
  },
])
