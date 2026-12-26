import { createServerOnlyFn } from '@tanstack/react-start';
import { auth } from '../auth';
import { db } from '../db';

export const createContext = createServerOnlyFn(
  async ({ request }: { request: Request }) => {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    return {
      session,
      db,
      /** The caller's request headers, for Better Auth calls made on their behalf. */
      headers: request.headers,
    };
  }
);

export type Context = Awaited<ReturnType<typeof createContext>>;
