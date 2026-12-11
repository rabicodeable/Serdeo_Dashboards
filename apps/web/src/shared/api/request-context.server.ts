import "server-only"

import { cookies } from "next/headers"

/** On the server, requests go straight to the API, as the signed-in user. */
export const requestContext = async () => ({
  baseUrl: process.env.API_URL ?? "",
  headers: { cookie: (await cookies()).toString() },
})
