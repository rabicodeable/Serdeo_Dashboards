import { NextResponse, type NextRequest } from "next/server"

import { isPublicPath, pathHeader, routes } from "@/shared/routes"

const isDev = process.env.NODE_ENV === "development"

/** Only scripts that carry this request's one-time code may run. */
const contentSecurityPolicy = (nonce: string) =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    // The live map: Mapbox tiles and styles, and the worker it draws them in
    "connect-src 'self' https://api.mapbox.com https://*.tiles.mapbox.com https://events.mapbox.com",
    "worker-src 'self' blob:",
    "child-src blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ")

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  // The browser only ever talks to this address, so the session cookie stays first-party
  if (pathname.startsWith("/api/")) {
    const api = new URL(process.env.API_URL ?? "")
    const url = new URL(api)
    // Set as a path, so "/api//other.example" can never reach another server
    url.pathname =
      api.pathname.replace(/\/$/, "") + pathname.slice("/api".length)
    url.search = search
    if (url.origin !== api.origin) {
      return new NextResponse(null, { status: 400 })
    }
    return NextResponse.rewrite(url)
  }

  // A quick check for people who are clearly signed out. The API has the final word
  if (!isPublicPath(pathname) && !request.cookies.has("session")) {
    const url = new URL(routes.signIn, request.url)
    if (pathname !== routes.home)
      url.searchParams.set("next", pathname + search)
    return NextResponse.redirect(url)
  }

  const policy = contentSecurityPolicy(btoa(crypto.randomUUID()))

  // Next.js reads the code from this header and adds it to its own scripts
  const headers = new Headers(request.headers)
  headers.set("Content-Security-Policy", policy)
  headers.set(pathHeader, pathname + search)

  const response = NextResponse.next({ request: { headers } })
  response.headers.set("Content-Security-Policy", policy)
  return response
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|icon.svg|apple-icon|manifest.webmanifest).*)",
  ],
}
