/**
 * The auth API is served by this same app, so in the browser the page's own
 * origin is always right. VITE_* values are inlined at build time, and the
 * Docker image is built in CI without the server's .env, so a build-time URL
 * would fall back to localhost there. The fallback is only used on the server.
 */
export function resolveAuthBaseURL(
  pageOrigin: string | undefined,
  fallback: string
): string {
  return pageOrigin ?? fallback;
}
