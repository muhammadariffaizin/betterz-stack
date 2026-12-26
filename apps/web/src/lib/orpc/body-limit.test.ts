import { describe, expect, it } from 'vitest';
import { MAX_BODY_BYTES, refuseLargeBody } from './body-limit';

const post = (length?: number) =>
  new Request('http://localhost/api/rpc/todo/create', {
    method: 'POST',
    headers: length === undefined ? {} : { 'content-length': String(length) },
  });

describe('refuseLargeBody', () => {
  it('refuses a body larger than the limit with 413', () => {
    expect(refuseLargeBody(post(MAX_BODY_BYTES + 1))?.status).toBe(413);
  });

  it('lets a body within the limit through', () => {
    expect(refuseLargeBody(post(MAX_BODY_BYTES))).toBeNull();
    expect(refuseLargeBody(post())).toBeNull();
  });
});
