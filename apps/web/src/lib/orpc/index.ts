import { ORPCError, os } from '@orpc/server';
import type { Context } from './context';

export const o = os.$context<Context>();

/**
 * Logs every error that isn't an expected refusal (a 4xx ORPCError), with the
 * procedure path, then passes it on. That includes oRPC's own 500s, such as a
 * response failing its output schema. Throw ORPCError for refusals
 * (NOT_FOUND, FORBIDDEN, CONFLICT...): a plain Error reaches the client as a
 * 500 "Internal server error" (see typed-errors.test.ts).
 */
const errorHandlerMiddleware = o.middleware(async ({ next, path }) => {
  try {
    return await next();
  } catch (error) {
    if (!(error instanceof ORPCError) || error.status >= 500) {
      // biome-ignore lint/suspicious/noConsole: the server log is where unexpected errors go
      console.error(`[ORPC Unhandled Error] on path: ${path.join('/')}`, error);
    }
    throw error;
  }
});

export const publicProcedure = o.use(errorHandlerMiddleware);

// biome-ignore lint/suspicious/useAwait: middleware pattern requires async for consistency
const requireAuth = o.middleware(async ({ context, next }) => {
  if (!context.session?.user) {
    throw new ORPCError('UNAUTHORIZED');
  }
  return next({
    context: {
      session: context.session,
      db: context.db,
    },
  });
});

export const protectedProcedure = publicProcedure.use(requireAuth);
