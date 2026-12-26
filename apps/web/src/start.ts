import { createMiddleware, createStart } from '@tanstack/react-start';
import { setResponseHeaders } from '@tanstack/react-start/server';

/**
 * Baseline security headers for every response the app server produces
 * (pages, server routes, server functions). Static assets served straight
 * from .output/public are not covered; set those at the reverse proxy.
 *
 * No script-src here: TanStack Start's inline hydration scripts would need a
 * per-request nonce first. Add one before tightening the CSP further.
 */
const SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy':
    "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

// Browsers ignore HSTS over plain http, but keep it off in dev so localhost
// on other ports is never pinned to https by mistake.
if (process.env.NODE_ENV === 'production') {
  SECURITY_HEADERS['Strict-Transport-Security'] = 'max-age=31536000';
}

// Set the headers on the H3 event *before* the page renders instead of
// rebuilding the finished Response afterwards. Rewrapping result.response
// (new Response(body, ...) / spreading the result) kept every rendered
// response reachable and leaked ~0.13 MiB per page view under load.
// Anything a route sets later still overrides these defaults.
const securityHeadersMiddleware = createMiddleware({ type: 'request' }).server(
  ({ next }) => {
    setResponseHeaders(new Headers(SECURITY_HEADERS));
    return next();
  }
);

export const startInstance = createStart(() => ({
  requestMiddleware: [securityHeadersMiddleware],
}));
