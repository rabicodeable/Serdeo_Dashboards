import { type NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  typedRoutes: true,
  transpilePackages: [
    "@serdeo/access",
    "@serdeo/contracts",
    "@serdeo/domain",
    "@serdeo/i18n",
    "@serdeo/ui",
  ],
  headers: () =>
    Promise.resolve([{ source: "/:path*", headers: securityHeaders }]),
}

export default createNextIntlPlugin("./src/shared/i18n/request.ts")(nextConfig)
