import { NextResponse, type NextRequest } from "next/server"

const isDev = process.env.NODE_ENV === "development"

/** Only scripts that carry this request's one-time code may run. */
const contentSecurityPolicy = (nonce: string) =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ")

export function proxy(request: NextRequest) {
  const policy = contentSecurityPolicy(btoa(crypto.randomUUID()))

  // Next.js reads the code from this header and adds it to its own scripts
  const headers = new Headers(request.headers)
  headers.set("Content-Security-Policy", policy)

  const response = NextResponse.next({ request: { headers } })
  response.headers.set("Content-Security-Policy", policy)
  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg).*)"],
}
