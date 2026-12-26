import { ORPCError } from '@orpc/server';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { todo } from '@/lib/db/schema/todo';
import { protectedProcedure } from '@/lib/orpc';

export const deleteTodo = protectedProcedure
  .input(z.object({ id: z.uuid() }))
  .handler(async ({ input, context }) => {
    const deleted = await context.db
      .delete(todo)
      .where(
        and(eq(todo.id, input.id), eq(todo.userId, context.session.user.id))
      )
      .returning({ id: todo.id });
    if (deleted.length === 0) {
      throw new ORPCError('NOT_FOUND', { message: 'Todo not found' });
    }
    return { success: true };
  });
