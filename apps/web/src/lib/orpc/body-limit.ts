/**
 * The largest request body the API reads. Checked from Content-Length before
 * the body is read, so a huge upload is refused without buffering it. Raise
 * it for an endpoint that takes files, and say why here.
 */
export const MAX_BODY_BYTES = 1024 * 1024;

/** A 413 response for a body over the limit, else null. */
export function refuseLargeBody(request: Request): Response | null {
  const length = Number(request.headers.get('content-length') ?? 0);
  return length > MAX_BODY_BYTES
    ? new Response('Request too large', { status: 413 })
    : null;
}
