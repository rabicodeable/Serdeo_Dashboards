import next from "@next/eslint-plugin-next"
import { defineConfig } from "eslint/config"

import { react } from "./react.js"

export const nextApp = defineConfig(react, next.configs["core-web-vitals"])
