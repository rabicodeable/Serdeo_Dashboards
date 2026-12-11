import { react } from "@serdeo/config/eslint/react"
import { defineConfig } from "eslint/config"

export default defineConfig(react, {
  // Files from the shadcn CLI keep its code style
  files: ["src/components/**"],
  rules: {
    "@typescript-eslint/array-type": "off",
    "@typescript-eslint/no-non-null-assertion": "off",
    "@typescript-eslint/prefer-optional-chain": "off",
    "no-restricted-syntax": "off",
    eqeqeq: "off",
  },
})
