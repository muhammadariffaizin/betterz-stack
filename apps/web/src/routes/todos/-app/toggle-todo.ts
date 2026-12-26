import { ORPCError } from '@orpc/server';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { todo } from '@/lib/db/schema/todo';
import { protectedProcedure } from '@/lib/orpc';

export const toggleTodo = protectedProcedure
  .input(z.object({ id: z.uuid(), completed: z.boolean() }))
  .handler(async ({ input, context }) => {
    // Matching on the owner too: another user's todo is "not found", the
    // same answer as an ID that doesn't exist.
    const [updatedTodo] = await context.db
      .update(todo)
      .set({ completed: input.completed })
      .where(
        and(eq(todo.id, input.id), eq(todo.userId, context.session.user.id))
      )
      .returning();
    if (!updatedTodo) {
      throw new ORPCError('NOT_FOUND', { message: 'Todo not found' });
    }
    return updatedTodo;
  });
