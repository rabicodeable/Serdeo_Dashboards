import { defineConfig } from "eslint/config"
import reactHooks from "eslint-plugin-react-hooks"

import { base } from "./base.js"

const physicalClass =
  "/(^|[\\s:])-?((m|p|scroll-m|scroll-p|border-|rounded-)[lr]-|text-(left|right)(\\s|$))/"

/** Project rules from CLAUDE.md that a machine can check. */
const projectRules = [
  {
    selector: "JSXOpeningElement[name.name='select']",
    message: "Use SelectInput from @serdeo/ui, not the browser dropdown.",
  },
  {
    selector:
      "JSXAttribute[name.name='type'][value.value=/^(date|time|month|week|datetime-local)$/]",
    message: "Use DateInput from @serdeo/ui, not the browser date picker.",
  },
  {
    selector: "JSXText[value=/\\p{L}{2}/u]",
    message: "Text must come from @serdeo/i18n, in English and Arabic.",
  },
  {
    selector:
      "JSXAttribute[name.name=/^(aria-label|alt|title|placeholder)$/] > Literal[value=/\\p{L}{2}/u]",
    message: "Text must come from @serdeo/i18n, in English and Arabic.",
  },
  {
    selector: `JSXAttribute[name.name='className'] :matches(Literal[value=${physicalClass}], TemplateElement[value.raw=${physicalClass}])`,
    message: "Use logical classes (ms-, pe-, text-start) so Arabic works.",
  },
  {
    selector: "BinaryExpression[operator=/^[!=]==$/] > *[property.name='role']",
    message: "Check a permission with can(), never a role name.",
  },
]

export const react = defineConfig(
  base,
  reactHooks.configs.flat.recommended,
  { rules: { "no-restricted-syntax": ["error", ...projectRules] } },
  {
    files: ["**/*.test.{ts,tsx}", "e2e/**"],
    rules: { "no-restricted-syntax": "off" },
  },
)
