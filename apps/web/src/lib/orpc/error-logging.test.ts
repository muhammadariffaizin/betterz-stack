import { call, ORPCError } from '@orpc/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { publicProcedure } from './index';

const context = { session: null, db: {} } as never;

const crashes = publicProcedure.handler(() => {
  throw new TypeError('boom');
});
// Saved, but the response breaks its own output schema.
const badOutput = publicProcedure
  .output(z.object({ accountNumber: z.string().nullable() }))
  .handler(() => ({ accountNumber: undefined }) as never);
const refuses = publicProcedure.handler(() => {
  throw new ORPCError('NOT_FOUND', { message: 'Todo not found' });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('unexpected errors', () => {
  it('are logged with the procedure path, then passed on', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(String);
    await expect(
      call(crashes, undefined, { context, path: ['todo', 'create'] })
    ).rejects.toThrow('boom');
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining('todo/create'),
      expect.any(TypeError)
    );
  });

  it('logs a response that fails its output schema', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(String);
    await expect(
      call(badOutput, undefined, { context, path: ['todo', 'create'] })
    ).rejects.toThrow('Output validation failed');
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining('todo/create'),
      expect.any(ORPCError)
    );
  });

  it('leaves expected refusals out of the log', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(String);
    await expect(call(refuses, undefined, { context })).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect(log).not.toHaveBeenCalled();
  });
});
