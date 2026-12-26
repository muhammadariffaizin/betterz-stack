import { describe, expect, it } from 'vitest';
import { resolveAuthBaseURL } from './auth-base-url';

describe('resolveAuthBaseURL', () => {
  it('uses the page origin in the browser, not the build-time URL', () => {
    expect(
      resolveAuthBaseURL('https://app.example.com', 'http://localhost:3000')
    ).toBe('https://app.example.com');
  });

  it('falls back to the configured URL on the server', () => {
    expect(resolveAuthBaseURL(undefined, 'http://localhost:3000')).toBe(
      'http://localhost:3000'
    );
  });
});
