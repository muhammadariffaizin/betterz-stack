import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', () => ({ db: {} }));
vi.mock('@/lib/auth', () => ({ auth: { api: {} } }));
vi.mock('@/lib/orpc/context', () => ({
  createContext: () =>
    Promise.resolve({ session: null, headers: new Headers() }),
}));

// Importing the route loads the whole router, which is slow the first time.
const IMPORT_TIMEOUT = 60_000;

type Handler = (args: { request: Request }) => Promise<Response>;

async function getSpec(nodeEnv: string): Promise<Response> {
  vi.resetModules();
  vi.stubEnv('NODE_ENV', nodeEnv);
  const { Route } = await import('./$');
  const handlers = Route.options.server?.handlers as { GET: Handler };
  return handlers.GET({
    request: new Request('http://localhost/api/spec.json'),
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('API description', () => {
  it(
    'is not served in production',
    async () => {
      const response = await getSpec('production');
      expect(response.status).toBe(404);
    },
    IMPORT_TIMEOUT
  );

  it(
    'is served in development',
    async () => {
      const response = await getSpec('development');
      expect(response.status).toBe(200);
    },
    IMPORT_TIMEOUT
  );
});
