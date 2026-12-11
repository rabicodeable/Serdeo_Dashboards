/** In the browser, requests go to this website and cookies are added by themselves. */
export const requestContext = () =>
  Promise.resolve({ baseUrl: "/api", headers: {} as Record<string, string> })
